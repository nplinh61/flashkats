export type Pose = 'main' | 'cheer' | 'comfort' | 'happy' | 'surprise' | 'sleep'

interface Props {
  pose: Pose
  className?: string
  alt?: string
}

export function Cami({ pose, className, alt = '' }: Props) {
  return <img className={className} src={`${import.meta.env.BASE_URL}mascot/kat-${pose}.png`} alt={alt} draggable={false} />
}
