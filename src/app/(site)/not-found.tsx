import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";

export default function MissingPage() {
  return (
    <div className="container-prose py-20 text-center">
      <p className="mono-note">Page unavailable</p>
      <h1 className="display-lg mt-4">This shelf is empty.</h1>
      <p className="body-copy mx-auto mt-4 max-w-lg">
        The page may have moved or the item may have left our selection.
        You can still explore the rest of the catalogue.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/products" className="btn btn-primary">
          Browse the edit
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
        <Link href="/" className="btn btn-ghost">Back to the front page</Link>
      </div>
    </div>
  );
}
