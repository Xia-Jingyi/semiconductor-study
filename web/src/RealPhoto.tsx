import FigureZoom from './FigureZoom'
import VisualEvidence from './VisualEvidence'
import './real-photo.css'

type RealPhotoInfo = {
  file: string
  preview?: string
  subject: string
  observation: string
  author: string
  license: string
  licenseUrl: string
}

// 仅五节配 Wikimedia Commons 实拍图；其余小节返回 null。
const REAL_PHOTOS: Record<string, RealPhotoInfo> = {
  'ch01-s1': {
    file: 'STM32-SEM-HD.jpg',
    subject: 'STM32F103裸片',
    observation: '扫描电镜实拍可看到裸片表面规则排布的功能区块与金属互连纹理；这只是芯片顶层外观，无法据此判读特征尺寸、工艺节点或电学参数。',
    author: 'ZeptoBars',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
  },
  'ch03-s2': {
    file: 'Silicon_single_crystal.jpg',
    subject: '硅单晶',
    observation: '照片呈现单晶硅的宏观外形与镜面反光；仅凭外观得不到晶向、氧碳含量、电阻率或位错密度等参数。',
    author: 'Massimiliano Lincetto',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  'ch05-s2': {
    file: 'Autostep_i-line_stepper.jpg',
    subject: 'i线步进机',
    observation: '可观察步进曝光机的控制面板、观察窗与顶部管路；设备外观照片不能给出数值孔径、曝光剂量、焦深或套刻精度等数值。',
    author: 'a13ean',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  'ch06-s7': {
    file:'TEM_of_silicon_nanowire_(5887830328).jpg',
    preview:'nist-nanowire-preview.jpg',
    subject:'硅纳米线与多层介质 · TEM',
    observation:'沿硅纳米线向外观察包围它的介质叠层，留意各层在不同方向的连续性。NIST 对原始透射电镜图作了着色，不能根据颜色推断元素、介电常数或具体沉积方法。',
    author:'NIST / National Institute of Standards and Technology',
    license:'美国联邦政府作品（美国公有领域）',
    licenseUrl:'https://commons.wikimedia.org/wiki/File:TEM_of_silicon_nanowire_(5887830328).jpg',
  },
  'ch09-s3': {
    file: 'Dry_etching_test_strucutres.jpg',
    subject: '硅ICP-DRIE结构SEM',
    observation: '电镜图可观察干法刻蚀测试结构的台阶、侧壁与表面形貌；图像缩放与灰度不构成量测，不能据此读出刻蚀速率、选择比或深宽比。',
    author: 'Mgerlt',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  },
}

export default function RealPhoto({sectionId, context}: {sectionId: string; context?: string}) {
  const photo = REAL_PHOTOS[sectionId]
  if (!photo) return null
  const commonsUrl = 'https://commons.wikimedia.org/wiki/File:' + photo.file
  return (
    <div className="real-photo">
      <FigureZoom>
        <figure className="real-photo-figure">
          <img
            className="real-photo-img"
            src={'./photos/' + (photo.preview ?? photo.file)}
            alt={photo.subject + '：Wikimedia Commons 实拍照片'}
            loading="lazy"
          />
          <figcaption><VisualEvidence kind="photo"/> <strong>{photo.subject}</strong>　{context && <>{context} </>}{photo.observation}</figcaption>
        </figure>
      </FigureZoom>
      <div className="real-photo-credit">
        <span>作者：{photo.author}</span>
        <span>原图：<a href={commonsUrl} target="_blank" rel="noreferrer">{photo.file}</a></span>
        <span>许可证：<a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a></span>
        {photo.preview
          ? <span>预览已缩放。<a href={'./photos/' + photo.file} target="_blank" rel="noreferrer">查看全尺寸照片</a></span>
          : <span>Wikimedia Commons 来源，未另修改</span>}
      </div>
    </div>
  )
}
