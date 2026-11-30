import json
import sys
from pathlib import Path

CONTENT_DIR = Path(r"D:\Semiconductor-Study\content")

REQUIRED_TOP = [
    "id", "number", "title", "titleEn", "stage", "bookPages",
    "readingMinutes", "oneLiner", "pipelinePosition", "tldr",
    "overviewDiagram", "sections", "quiz", "keyTerms"
]
REQUIRED_SECTION = ["id", "title", "intuition", "engineering", "keyTakeaways", "deepDive"]
REQUIRED_QUIZ = ["id", "question", "options", "answerIndex", "explanation"]


def validate_chapter(path: Path) -> list[str]:
    errors = []
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception as e:
        return [f"Invalid JSON: {e}"]

    for key in REQUIRED_TOP:
        if key not in data:
            errors.append(f"Missing top-level field: {key}")

    if not isinstance(data.get("tldr"), list) or len(data.get("tldr", [])) < 2:
        errors.append("tldr should be a list with at least 2 items")

    sections = data.get("sections", [])
    if not isinstance(sections, list) or len(sections) < 3:
        errors.append("sections should be a list with at least 3 sections")
    else:
        for i, sec in enumerate(sections):
            for k in REQUIRED_SECTION:
                if k not in sec:
                    errors.append(f"section[{i}] missing field: {k}")
            dd = sec.get("deepDive")
            if isinstance(dd, dict):
                for dk in ["title", "bookRef", "content"]:
                    if dk not in dd:
                        errors.append(f"section[{i}].deepDive missing: {dk}")
            else:
                errors.append(f"section[{i}].deepDive must be an object")

    quiz = data.get("quiz", [])
    if not isinstance(quiz, list) or len(quiz) < 4:
        errors.append("quiz should have at least 4 questions")
    else:
        for i, q in enumerate(quiz):
            for k in REQUIRED_QUIZ:
                if k not in q:
                    errors.append(f"quiz[{i}] missing field: {k}")
            opts = q.get("options", [])
            idx = q.get("answerIndex", -1)
            if not isinstance(opts, list) or len(opts) < 2:
                errors.append(f"quiz[{i}].options invalid")
            elif not (0 <= idx < len(opts)):
                errors.append(f"quiz[{i}].answerIndex out of range: {idx}")

    return errors


def main():
    files = sorted(CONTENT_DIR.glob("ch*.json"))
    if not files:
        print("No ch*.json files found yet in", CONTENT_DIR)
        sys.exit(0)

    total_errors = 0
    for f in files:
        errs = validate_chapter(f)
        if errs:
            print(f"[FAIL] {f.name}:")
            for e in errs:
                print(f"  - {e}")
            total_errors += len(errs)
        else:
            data = json.loads(f.read_text(encoding="utf-8"))
            print(f"[OK] {f.name}: {len(data['sections'])} sections, {len(data['quiz'])} quizzes, {len(data['keyTerms'])} terms")

    if total_errors:
        print(f"\nValidation failed with {total_errors} error(s).")
        sys.exit(1)
    print("\nAll existing chapter files passed validation!")


if __name__ == "__main__":
    main()
