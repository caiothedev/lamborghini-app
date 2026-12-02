export default function HeroSection() {
    return (
        <section data-hero className="relative flex flex-col justify-end h-[100vh] w-full overflow-hidden px-4 md:px-8 lg:px-12 py-8 md:py-10">
            <video
                className="absolute inset-0 h-full w-full object-cover"
                src="/hero/temerario-spyder.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-hidden="true"
            />
            <div className="relative z-10 flex flex-row items-center justify-between">
                <div className="flex flex-col">
                    <span>PERFORMACE SEM LIMITES</span>
                    <h1 className="title-text text-5xl">TEMERARIO SPYDER</h1>
                </div>
                <button>Explore Mais</button>
            </div>
            <div className="absolute inset-0 h-full w-full hero-gradient z-9" />
        </section>
    )
}