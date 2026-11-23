import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="bg-[#122720] text-white">
      <div className="container-wide grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4">
        {/* Column 1: Identity */}
        <div>
          <div className="eyebrow text-[#C7A66A]">Jayamukhi Institute</div>
          <h2 className="mt-4 text-2xl font-normal leading-snug">
            Knowledge that moves the world forward.
          </h2>
          <p className="mt-4 text-xs leading-6 text-white/60">
            Jayamukhi Institute of Technological Sciences is committed to academic rigor, cutting-edge engineering R&D, and holistic student development.
          </p>
          <div className="mt-4 text-[11px] text-[#C7A66A] font-semibold uppercase tracking-wider">
            NBA & NAAC Accredited • AICTE Approved
          </div>
        </div>

        {/* Column 2: Academics */}
        <div>
          <div className="eyebrow text-[#C7A66A]">Academics & Faculty</div>
          <div className="mt-4 grid gap-2.5 text-xs text-white/75">
            <Link href="/departments" className="hover:text-white transition-colors">Academic Departments</Link>
            <Link href="/departments/cse" className="hover:text-white transition-colors">Computer Science (CSE)</Link>
            <Link href="/departments/aiml" className="hover:text-white transition-colors">AI & Machine Learning</Link>
            <Link href="/departments/ece" className="hover:text-white transition-colors">Electronics & Comm (ECE)</Link>
            <Link href="/faculty" className="hover:text-white transition-colors">Faculty Directory</Link>
            <Link href="/admissions" className="hover:text-white transition-colors">Programs & Eligibility</Link>
          </div>
        </div>

        {/* Column 3: Student & Career */}
        <div>
          <div className="eyebrow text-[#C7A66A]">Student & Career</div>
          <div className="mt-4 grid gap-2.5 text-xs text-white/75">
            <Link href="/placements" className="hover:text-white transition-colors">Training & Placements (T&P)</Link>
            <Link href="/campus-life" className="hover:text-white transition-colors">Campus Life & Clubs</Link>
            <Link href="/gallery" className="hover:text-white transition-colors">Campus Photo Gallery</Link>
            <Link href="/news" className="hover:text-white transition-colors">Official Circulars & News</Link>
            <Link href="/admin/login" className="hover:text-white transition-colors">Staff & Admin Login</Link>
          </div>
        </div>

        {/* Column 4: Location & Contact */}
        <div>
          <div className="eyebrow text-[#C7A66A]">Campus Location</div>
          <p className="mt-4 text-xs leading-6 text-white/75">
            Chennaraopet Road, Narsampet,<br />
            Warangal District, Telangana 506332.<br />
            India.
          </p>
          <div className="mt-4 text-xs text-white/75 space-y-1">
            <p><strong>Phone:</strong> +91 8718-223456</p>
            <p><strong>Email:</strong> principal@jits.ac.in</p>
          </div>
          <Link 
            href="/admissions" 
            className="mt-5 inline-block border-b border-[#C7A66A] pb-1 text-xs text-[#C7A66A] font-semibold hover:text-white transition-colors"
          >
            Admissions Enquiry Desk ↗
          </Link>
        </div>
      </div>

      <div className="container-wide flex flex-col justify-between gap-3 border-t border-white/15 py-6 text-[10px] tracking-wider text-white/45 md:flex-row">
        <span>© {new Date().getFullYear()} JAYAMUKHI INSTITUTE OF TECHNOLOGICAL SCIENCES. ALL RIGHTS RESERVED.</span>
        <span>AFFILIATED TO JNTUH HYDERABAD | AUTONOMOUS INSTITUTION</span>
      </div>
    </footer>
  );
}
