import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap page narrow">
      <h1>We could not find this page</h1>
      <p className="lead">The kitchen may have stopped its listing.</p>
      <p>
        <Link className="btn" href="/">
          See all areas
        </Link>
      </p>
    </div>
  );
}
