import { useImage } from '../db/images'
import { useT } from '../lib/useT'

/** A card picture. Shows nothing when the picture is missing, for example on another device. */
export function CardImage({ id }: { id: string | undefined }) {
  const { t } = useT()
  const data = useImage(id)
  return data ? <img className="cimg" src={data} alt={t.more.img.alt} /> : null
}
