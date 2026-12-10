export default function Footer() {
  return (
    <footer className="mt-16 bg-ink text-white/70">
      <div className="hazard-stripe h-1" />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm sm:grid-cols-3">
        <div>
          <div className="font-display text-2xl font-bold text-white">
            E<span className="text-safety">TRUCK</span>
          </div>
          <p className="mt-2">Ачааны машин, хүнд техникийн сэлбэг хэрэгслийн онлайн дэлгүүр.</p>
        </div>
        <div>
          <div className="font-semibold text-white">Холбоо барих</div>
          <p className="mt-2">Утас: 0000-0000</p>
          <p>Улаанбаатар хот</p>
        </div>
        <div>
          <div className="font-semibold text-white">Төлбөр</div>
          <p className="mt-2">QPay, дансаар шилжүүлэх</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">© Etruck · Зураг: <a href="https://unsplash.com" className="underline hover:text-white">Unsplash</a></div>
    </footer>
  );
}
