import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-[#0a0a0a] border-t border-[#2a2a2a] pt-16 pb-8 px-4 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <Link href="/" className="flex items-center gap-2 mb-4">
             <img src="/logo.jpeg" alt="SSC Logo" className="h-10 w-10 object-cover rounded-lg" />
             <h1 className="text-xl font-black text-white">The Snack Shakes</h1>
          </Link>
          <p className="text-gray-400 text-sm max-w-sm mb-6 mt-2">
            Flame Grilled Burgers & Thick Shakes. Taste That Makes You Go WOW! 🚀 Order online for delivery, takeaway or dine-in.
          </p>
          <div className="flex gap-4">
            <a href="#" className="w-10 h-10 rounded-full bg-[#1a1a1a] flex items-center justify-center text-gray-400 hover:bg-[#1877F2] hover:text-white transition-all">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"></path></svg>
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-[#1a1a1a] flex items-center justify-center text-gray-400 hover:bg-gradient-to-tr hover:from-[#f09433] hover:via-[#dc2743] hover:to-[#bc1888] hover:text-white transition-all">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37zm1.5-4.87h.01"></path></svg>
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-[#1a1a1a] flex items-center justify-center text-gray-400 hover:bg-[#25D366] hover:text-white transition-all">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"></path></svg>
            </a>
          </div>
        </div>

        <div>
           <h3 className="text-white font-bold mb-4">Quick Links</h3>
           <ul className="space-y-3">
             <li><Link href="/menu" className="text-gray-400 hover:text-orange-400 text-sm transition-colors">Full Menu</Link></li>
             <li><Link href="/combo" className="text-gray-400 hover:text-orange-400 text-sm transition-colors">Build Combo</Link></li>
             <li><Link href="/spin" className="text-gray-400 hover:text-orange-400 text-sm transition-colors">Spin & Win</Link></li>
             <li><Link href="/rewards" className="text-gray-400 hover:text-orange-400 text-sm transition-colors">Rewards</Link></li>
           </ul>
        </div>

        <div>
           <h3 className="text-white font-bold mb-4 text-orange-500">📍 Find Us</h3>
           <address className="not-italic text-sm text-gray-400 space-y-2">
             <p>123 Burger Boulevard,</p>
             <p>Foodie District, Block C</p>
             <p>Bangalore, Karnataka 560001</p>
             <p className="pt-2">📞 +91 98765 43210</p>
           </address>
        </div>
      </div>
      <div className="max-w-7xl mx-auto border-t border-[#1a1a1a] mt-12 pt-8 text-center text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} The Snack Shakes Cafe. All Rights Reserved.</p>
      </div>
    </footer>
  );
}
