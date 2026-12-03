import Image from "next/image"

export default function ConfigureYourSection() {
    return (
        <section className="flex flex-col gap-5 px-4 md:px-8 lg:px-12 py-8 md:py-10">
            <div className="flex flex-row items-center justify-center gap-3 md:gap-5">
                <button className="flex">
                    <span></span>
                    <div />
                </button>
            </div>
            <div className="relative">
                <div className="max-w-2xl">
                    <span>CONFIGURE SEU</span>
                    <h2 className="title-text text-6xl">NOME DO MODELO</h2>
                </div>
                <Image />
            </div>
        </section>
    )
}