import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import logo from "@/assets/brand/nigehbaan-mark.svg";

const NotFound = () => (
  <div className="relative flex min-h-screen flex-col overflow-x-clip text-ink-body">
    <Navbar />
    <main id="main" className="relative flex flex-1 items-center justify-center px-6 pb-16 pt-28">
      <div aria-hidden="true" className="geo-pattern pointer-events-none absolute inset-0" />
      <div className="relative w-full max-w-md text-center">
        <img src={logo} alt="" width={64} height={64} className="mx-auto mb-6 h-16 w-16" />
        <p className="mono num mb-2 text-[13px] text-ink-muted">404</p>
        <h1 className="text-display pb-1 text-[34px] font-semibold tracking-[-0.04em]">Page not found</h1>
        <p className="mt-3 text-[15.5px] text-ink-secondary">The page you asked for does not exist on this site.</p>
        <Link to="/" className="btn btn-primary mt-8 h-11 px-6">
          Back to Nigehbaan Systems
        </Link>
      </div>
    </main>
    <Footer />
  </div>
);

export default NotFound;
