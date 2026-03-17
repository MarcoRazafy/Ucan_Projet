import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faGlobe,
  faGraduationCap,
  faBriefcase,
  faUserTie,
  faRocket,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';

export default function AboutPage() {
  return (
    <div
      className="min-h-screen px-6 py-10"
      style={{
        backgroundImage: "url('/public/background1.png')", // Chemin de l'image d'arrière-plan
        backgroundSize: 'cover', // L'image couvre tout l'écran
        backgroundPosition: 'center', // Centrer l'image
        backgroundRepeat: 'no-repeat', // Empêcher la répétition de l'image
        backgroundAttachment: 'fixed', // Rendre l'arrière-plan fixe
      }}
    >
      <div
      data-aos="zoom-in"
      data-aos-duration="1200"
      data-aos-delay="300"
      data-aos-once="true" className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-[#1F1F28]">À propos de UCAN</h1>
          <p className="mt-4 text-lg text-[#6B7280] max-w-3xl mx-auto">
            UCAN est une plateforme digitale conçue pour accompagner les personnes qui souhaitent
            immigrer, étudier ou travailler au Canada. Elle centralise les informations,
            opportunités et ressources nécessaires pour transformer votre projet international en
            réalité.
          </p>
        </div>

        {/* Mission */}
        <div className="grid md:grid-cols-2 gap-10 items-center mb-16">
          <div>
            <h2 className="text-2xl font-bold text-[#1F1F28] mb-4">Notre mission</h2>

            <p className="text-[#374151] leading-7">
              UCAN a pour mission de faciliter l'accès aux opportunités internationales en
              fournissant des informations fiables, des ressources pratiques et un accompagnement
              structuré pour les personnes souhaitant construire leur avenir à l’international.
            </p>

            <p className="mt-4 text-[#374151] leading-7">
              La plateforme vise particulièrement à aider les talents africains et francophones à
              accéder aux opportunités d’études, d’emploi et d’immigration au Canada.
            </p>
          </div>

          <div className="bg-[#F8F8FA] rounded-2xl p-8 border border-[#ECECF1]">
            <FontAwesomeIcon icon={faRocket} className="text-[#E71C24] text-4xl mb-4" />

            <h3 className="text-xl font-semibold mb-2">Une plateforme pour accélérer votre projet</h3>

            <p className="text-[#6B7280]">
              UCAN regroupe les informations essentielles pour vous aider à préparer efficacement
              votre projet de mobilité internationale.
            </p>
          </div>
        </div>

        {/* Services */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-center text-[#1F1F28] mb-10">Ce que vous trouverez sur UCAN</h2>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white border border-[#ECECF1] rounded-2xl p-6 shadow-sm">
              <FontAwesomeIcon icon={faGraduationCap} className="text-[#E71C24] text-2xl mb-3" />
              <h3 className="font-semibold mb-2">Études au Canada</h3>
              <p className="text-[#6B7280] text-sm">
                Découvrez les opportunités d'études, les établissements et les informations
                nécessaires pour préparer votre projet académique.
              </p>
            </div>

            <div className="bg-white border border-[#ECECF1] rounded-2xl p-6 shadow-sm">
              <FontAwesomeIcon icon={faBriefcase} className="text-[#E71C24] text-2xl mb-3" />
              <h3 className="font-semibold mb-2">Opportunités d'emploi</h3>
              <p className="text-[#6B7280] text-sm">
                Accédez à des offres d'emploi, conseils de carrière et informations sur les secteurs
                qui recrutent au Canada.
              </p>
            </div>

            <div className="bg-white border border-[#ECECF1] rounded-2xl p-6 shadow-sm">
              <FontAwesomeIcon icon={faGlobe} className="text-[#E71C24] text-2xl mb-3" />
              <h3 className="font-semibold mb-2">Immigration</h3>
              <p className="text-[#6B7280] text-sm">
                Informez-vous sur les programmes d'immigration, les procédures et les étapes
                nécessaires pour immigrer au Canada.
              </p>
            </div>
          </div>
        </div>

        {/* Vision */}
        <div className="bg-[#F8F8FA] rounded-2xl border border-[#ECECF1] p-10 text-center">
          <FontAwesomeIcon icon={faUsers} className="text-[#E71C24] text-3xl mb-4" />

          <h2 className="text-2xl font-bold mb-4">Notre vision</h2>

          <p className="max-w-3xl mx-auto text-[#374151] leading-7">
            UCAN ambitionne de devenir une plateforme de référence pour la mobilité internationale
            des talents francophones en centralisant les opportunités, les ressources et les
            accompagnements nécessaires pour réussir un projet de vie à l'étranger.
          </p>
        </div>
      </div>
    </div>
  );
}