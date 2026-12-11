import Image from 'next/image'
export default function Icon() {
  return <Image src="/icon.png" alt="" width={512} height={512} style={{ width: 28, height: 28, borderRadius: 6 }} />
}
