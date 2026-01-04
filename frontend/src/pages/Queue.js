import QueueView from "../components/QueueView";   // FIXED PATH
import { Link } from "react-router-dom";

export default function Queue() {
  return (
    <div className="page">
      <h1>Live Queue Status</h1>
      <QueueView />
      <br/>
      <Link to="/" className="link-btn">Back Home</Link>
    </div>
  );
}
