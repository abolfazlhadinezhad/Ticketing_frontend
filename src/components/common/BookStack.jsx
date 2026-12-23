import './book-stack.css'

export default function BookStack() {
  return (
    <div
      className="book-stack"
      aria-hidden="true"
    >
      {['green', 'gold', 'teal'].map((cover) => (
        <div
          key={cover}
          className={'volume volume-' + cover}
        >
          <span className="cover" />
          <span className="spine" />
          <span className="pages" />
          <span className="fore-edge" />
        </div>
      ))}
    </div>
  )
}
