import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1>We could not find this page</h1>
      <p>The kitchen may have stopped its listing.</p>
      <Link className="btn" href="/">
        See all areas
      </Link>
    </>
  );
}
