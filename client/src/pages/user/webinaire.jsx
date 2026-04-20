import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faVideo, faCalendarXmark } from '@fortawesome/free-solid-svg-icons';

export default function WebinairesPage() {
  return (
    <div
      className="min-h-screen bg-[#F8F8FA] p-4 md:p-6"
      style={{
        backgroundImage: "url('/background1.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      }}
    >
      <div
        data-aos="zoom-in"
        data-aos-duration="1200"
        data-aos-delay="300"
        data-aos-once="true"
        className="mx-auto max-w-5xl"
      >
        <div className="mb-6 rounded-3xl border border-[#ECECF1] bg-white px-6 py-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#1F1F28] md:text-3xl">
                Webinaires
              </h1>
              <p className="mt-2 text-sm text-[#6B7280] md:text-base">
                Consultez les prochains webinaires proposés par UCAN.
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
              <FontAwesomeIcon
                icon={faVideo}
                className="text-xl text-[#E71C24]"
              />
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#ECECF1] bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#FFF1F2]">
            <FontAwesomeIcon
              icon={faCalendarXmark}
              className="text-3xl text-[#E71C24]"
            />
          </div>

          <h2 className="text-xl font-bold text-[#1F1F28] md:text-2xl">
            Aucun webinaire disponible
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#6B7280] md:text-base">
            Il n’y a actuellement aucun webinaire programmé sur la plateforme.
            Revenez bientôt pour découvrir les prochaines sessions UCAN.
          </p>

          <div className="mt-6 inline-flex rounded-full border border-[#F3D6D8] bg-[#FFF8F8] px-4 py-2 text-sm font-medium text-[#BF1F25]">
            De nouveaux webinaires seront bientôt ajoutés
          </div>
        </div>
      </div>
    </div>
  );
}