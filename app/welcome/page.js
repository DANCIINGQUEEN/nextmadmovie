import Link from "next/link";
import { Play, ArrowRight } from "lucide-react";

export default function Welcome() {
  return (
    <main className="welcome-page">
      <div className="welcome-content">
        <div className="welcome-logo" aria-hidden="true"><Play size={36} fill="currentColor" strokeWidth={0} /></div>
        <h1>lolmadmovie<span>.</span></h1>
        <Link className="start-button" href="/">시작하기 <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
    </main>
  );
}
