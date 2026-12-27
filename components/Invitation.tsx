import Link from 'next/link'

export default function Invitation() {
  return (
    <>
      {' '}
      <span className="label">The next step</span>
      <h2>
        Start with a <em>conversation.</em>
      </h2>
      <p>Andy or Joe, our patient coordinators, will be in touch personally as soon as they can.</p>
      <Link prefetch={false} className="pill" href="/request">
        Request a consultation
      </Link>
      <div>
        Or call <a href="tel:+14245428881">(424) 542-8881</a> · <a href="tel:+19492098317">(949) 209-8317</a>
      </div>
    </>
  )
}
