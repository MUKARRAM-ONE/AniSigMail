export function PageIntro({ title, children }: { title: string; children: string }) {
  return (
    <div className="bg-stage pt-12 pb-20 text-white lg:pt-20 lg:pb-28">
      <div className="wrap">
        <h1 className="display max-w-[16ch]">{title}</h1>
        <p className="mt-7 max-w-[40rem] text-lg leading-relaxed text-mist lg:text-xl">{children}</p>
      </div>
    </div>
  );
}
