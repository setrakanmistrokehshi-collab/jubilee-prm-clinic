export default function Toast({ message, visible }) {
  return <div role="status" className={`success-toast ${visible ? 'show' : ''}`}>{message}</div>;
}
