import { SECTIONS } from "./servicesData";

const SERVICE_TITLES = [
  "Visual identity",
  "Logo design",
  "Art direction",
  "Animations",
  "Editorial design",
];

export default function ServicesShowcase() {
  return (
    <section
      className="
        mx-auto
        w-full
        px-[5%]
        pt-12
        pb-24

        md:px-[1.8%]
        md:pt-[5vw]
        md:pb-[10vw]
      "
    >
      <div
        className="
          flex
          flex-col
          gap-12

          md:gap-[4vw]
        "
      >
        {SECTIONS.map((section, index) => (
          <article
            key={section.src}
            className="
              grid
              grid-cols-6
              items-baseline
              gap-x-3
              gap-y-3

              md:grid-cols-12
              lg:gap-x-5
            "
          >
            {/* NUMBER */}

            <span
              className="
                col-start-1
                col-span-1
                font-black
                text-[28px]
                leading-none
                tracking-[-0.025em]

                md:col-span-2
                md:text-[clamp(26px,3.2vw,60px)]
              "
            >
              {index + 1}.
            </span>

            {/* SERVICE TITLE */}

            <h3
              className="
                col-start-2
                col-span-5
                font-medium
                text-[28px]
                leading-none
                tracking-[-0.025em]

                md:col-start-3
                md:col-span-6
                md:text-[clamp(26px,3.2vw,60px)]
              "
            >
              {SERVICE_TITLES[index]}
            </h3>

            {/* DESCRIPTION */}

            <p
              className="
                col-start-2
                col-span-5
                font-medium
                text-[16px]
                leading-[1.25]
                tracking-[-0.015em]

                md:col-start-9
                md:col-span-4
                md:max-w-[90%]
                md:text-[clamp(15px,1.45vw,26px)]
              "
            >
              {section.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
