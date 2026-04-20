import { useEffect, useMemo, useState } from 'react';
import AOS from "aos";
import loadingGif from "/public/GIFsalut.gif";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBookOpen,
  faBriefcase,
  faVideo,
  faArrowRight,
  faChevronRight,
  faCalendarDays,
  faCalendarCheck,
  faCircle,
} from '@fortawesome/free-solid-svg-icons';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { userApi } from '../../services/api';
import { fmtDate } from '../../utils/helpers';

const quickCards = [
  {
    id: 1,
    title: 'Guides\nImmigration',
    description: 'Accédez à tous les guides complets',
    buttonText: 'Consulter',
    icon: faBookOpen,
    to: '/publications'
  },
  {
    id: 2,
    title: "Opportunités\nd’Emploi",
    description: 'Consultez les dernières offres publiées',
    buttonText: 'Voir les Jobs',
    icon: faBriefcase,
    to: '/Opportunités'
    ,
  },
  {
    id: 3,
    title: 'Webinaires\nà venir',
    description: 'Prochains événements',
    buttonText: "S’inscrire",
    icon: faVideo,
    to: '/webinaire'
  },
];



function DashboardHeader({ user }) {
  return (
    <section className="space-y-2 flex flex-col items-start gap-5 md:flex-row md:items-center">
      <h1
        data-aos="fade-up"
        data-aos-duration="1200"
        data-aos-delay="300"
        data-aos-once="true" className="text-[2.1rem] font-bold tracking-[-0.02em] text-capitalize text-[#1F1F28] md:text-[2.4rem]">
        Bienvenue, {user?.name || 'Utilisateur'} !
      </h1>
      <img
      className="h-20 transition-transform duration-300 hover:scale-105"
      src={loadingGif} alt="loading"/>
    </section>
  );
}

function QuickAccessCards() {
  return (
    <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      {quickCards.map((card) => (
        <article
          data-aos="zoom-in"
          data-aos-duration="1200"
          data-aos-delay="300"
          data-aos-once="true"
          key={card.id}
          className="rounded-[24px] border border-[#ECECF1] p-5 shadow-[0_8px_24px_rgba(0,0,0,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(0,0,0,0.09)] w-full min-h-[250px]"
          style={{
            backgroundImage: "url('/public/image1.png')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="flex h-full flex-col justify-between">
            <div>
              <div className="mb-4 flex items-start justify-between gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDEDEE] text-[#E71C24] shadow-sm">
                  <FontAwesomeIcon icon={card.icon} className="text-3xl" />
                </div>
                <h3 className="whitespace-pre-line text-[1.3rem] leading-[1.15] font-bold text-[#1F1F28]">
                  {card.title}
                </h3>

                <button className="flex h-9 w-9 items-center justify-center rounded-full text-[#E71C24] transition hover:bg-[#FFF1F2]">
                  <FontAwesomeIcon icon={faChevronRight} className="text-base" />
                </button>
              </div>

              <p className="max-w-[250px] text-[1rem] leading-snug text-[#4B5563] ">
                {card.description}
              </p>
            </div>

            <div className="mb-5">
              <a
                href={card.to}
                className="inline-flex h-[45px] w-[190px] items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-ucan-red-dark to-[#FF2430] px-5 text-[.8rem] font-semibold text-white shadow-[0_8px_20px_rgba(231,28,36,0.24)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_12px_24px_rgba(231,28,36,0.3)]"
              >
                <span>{card.buttonText}</span>
                <FontAwesomeIcon icon={faArrowRight} className="text-1rem" />
              </a>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

function PublicationCard({ publication }) {
  return (
    <article
      data-aos="zoom-in"
      data-aos-duration="1200"
      data-aos-delay="300"
      data-aos-once="true"
      className="overflow-hidden rounded-[24px] border border-[#ECECF1] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(0,0,0,0.1)]"

    >
      <div
        className="relative h-[160px] w-full overflow-hidden rounded-t-[24px]">
        {publication.image_url ? (
          <img
            src={publication.image_url}
            alt={publication.title}
            className="h-full w-full object-cover transition duration-500 hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#FDEDEE] text-[#E71C24] text-lg font-semibold">
            UCAN
          </div>
        )}

        {/* Badge affichant la catégorie */}
        <span className="absolute top-4 left-4 inline-flex items-center rounded-full bg-[#E71C24] px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm">
          {publication.category}
        </span>
      </div>

      <div className="space-y-4 p-5" style={{
        backgroundImage: "url('/public/image1.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}>
        <div>
          <h3 className="line-clamp-2 text-[1.25rem] leading-tight font-bold text-[#1F1F28] md:text-[1.45rem]">
            {publication.title}
          </h3>
        </div>

        {publication.category === 'JOB' && publication.salary && (
          <div className="flex items-center justify-between gap-3">
            <p className="text-[1.05rem] font-medium text-green-600">
              {publication.salary}
            </p>
          </div>
        )}

        <div className="text-sm text-[#6B7280]">
          {fmtDate(publication.created_at)}
        </div>

1        
        <a
          href={
            publication.category === 'IMMIGRATION' || publication.category === 'ETUDE'
              ? `/publications/`
              : `/Opportunités/`
          }
          className="inline-flex h-[44px] w-[160px] items-center justify-center rounded-2xl border border-[#E71C24] px-5 text-sm font-semibold text-[#E71C24] transition hover:bg-[#E71C24] hover:text-white"
        >
          Voir plus
        </a>
      </div>
    </article>
  );
}

function WebinarCard({ webinarLink }) {
  return (
    <article
      data-aos="flip-left"
      data-aos-duration="1200"
      data-aos-delay="300"
      data-aos-once="true" className="rounded-[24px] bg-[#B5121B] p-0 shadow-[0_10px_26px_rgba(183,18,27,0.24)] w-full min-h-[290px]"
      style={
        {
          backgroundImage: "url('/public/image3.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
      }
    >
      <div className="h-full w-full rounded-[24px] bg-[linear-gradient(180deg,rgba(231,28,36,0.78),rgba(120,10,17,0.92))] p-5 text-white">
        <div className="mb-5 flex items-start justify-between gap-3">
          <span className="inline-flex items-center rounded-full bg-white/12 px-3.5 py-1.5 text-sm font-semibold backdrop-blur-sm">
            Webinaire
          </span>

          <span className="inline-flex items-center rounded-full bg-black/25 px-3 py-1.5 text-sm font-semibold backdrop-blur-sm">
            <FontAwesomeIcon icon={faCircle} className="mr-2 text-[8px] text-red-300" />
            LIVE
          </span>
        </div>

        <div className="flex min-h-[210px] flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-[1.9rem] leading-tight font-bold">
              Étudier au Canada
            </h3>

            <div className="flex items-center gap-3 text-base text-white/90">
              <FontAwesomeIcon icon={faCalendarDays} className="text-sm" />
              <span>Prochain événement UCAN(aucun événement)</span>
            </div>
          </div>

          <a
            href="/webinaire"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-[50px] w-[180px] items-center justify-center gap-3 rounded-2xl bg-white px-5 text-base font-bold text-[#E71C24] transition hover:scale-[1.02] hover:bg-[#FFF5F5]"
          >
            S’inscrire
            <FontAwesomeIcon icon={faArrowRight} />
          </a>
        </div>
      </div>
    </article>
  );
}

function ContentCards({ publications, webinarLink }) {
  return (
    <section
      className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {publications.map((publication) => (
        <PublicationCard key={publication.id} publication={publication} />
      ))}

      <WebinarCard webinarLink={webinarLink} />
    </section>
  );
}

function ConsultationCard({ consultationLink }) {
  return (
    <aside
      data-aos="zoom-in"
      data-aos-duration="1200"
      data-aos-delay="300"
      data-aos-once="true"
      className="w-full rounded-[24px] border border-[#ECECF1] bg-white p-0 shadow-[0_8px_24px_rgba(0,0,0,0.05)]"
    >
      <div className="px-6 pt-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl text-[#E71C24]">
            <FontAwesomeIcon icon={faCalendarCheck} className="text-xl" />
          </div>

          <h3 className="text-[1.2rem] font-bold leading-tight text-[#1F1F28]">
            Analyse de votre projet Canada
          </h3>
        </div>

        <div className="mt-5 h-px w-full bg-[#ECECF1]" />
      </div>

      <div className="px-6 pb-6 pt-5">
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 text-[#1F1F28]">
              <FontAwesomeIcon
                icon={faCalendarDays}
                className="text-lg text-[#E71C24]"
              />
              <span className="text-[1.15rem] font-semibold">
                Limite non définie
              </span>
            </div>

            <span className="inline-flex items-center rounded-full bg-[#DCFCE7] px-3 py-1 text-sm font-semibold text-[#15803D]">
              À compléter
            </span>
          </div>

          <div className="text-[1rem] font-medium leading-7 text-[#4B5563]">
            Remplissez ce formulaire pour nous permettre de mieux comprendre
            votre projet d’immigration, d’études ou de travail au Canada.
          </div>

          <div className="flex flex-col items-center">
            <div className="flex h-[120px] w-[150px] items-end justify-end">
              <img
                src="/image2.png"
                alt="Illustration analyse de projet"
                className="h-full w-full object-contain"
              />
            </div>

            <a
              href={consultationLink || '#'}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-[50px] w-[220px] items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#C9151C] to-[#FF2430] px-6 text-[.9rem] font-semibold text-white shadow-[0_10px_22px_rgba(231,28,36,0.22)] transition-all duration-300 hover:scale-[1.02]"
            >
              Remplir le formulaire
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}


function OpportunitiesTable({ rows, loading }) {
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 3;

  // Calculer les lignes à afficher
  const totalPages = Math.ceil(rows.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const currentRows = rows.slice(startIndex, startIndex + rowsPerPage);

  return (
    <section
      
      className="overflow-hidden rounded-[24px] border border-[#ECECF1] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.05)] w-full">
      <div className="px-6 py-5">
        <h2
         className="text-[1.8rem] font-bold leading-tight text-[#1F1F28]">
          Opportunités Récentes
        </h2>
      </div>

      {loading ? (
        <div className="px-6 py-10">
          <Spinner color="black" size="md" />
        </div>
      ) : rows.length === 0 ? (
        <div className="px-6 py-10">
          <EmptyState
            icon="📄"
            title="Aucune opportunité"
            sub="Aucune publication JOB ou ETUDE récente"
          />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto w-full">
            <table className="min-w-full">
              <thead className="bg-[#FAFAFB]">
                <tr className="border-y border-[#ECECF1]">
                  <th className="px-8 py-4 text-left text-[0.95rem] font-semibold text-[#1F1F28]">
                    Poste
                  </th>
                  <th className="px-8 py-4 text-left text-[0.95rem] font-semibold text-[#1F1F28]">
                    Type
                  </th>
                  <th className="px-8 py-4 text-left text-[0.95rem] font-semibold text-[#1F1F28]">
                    Date de publication
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F1F1F4]">
                {currentRows.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FCFCFD] transition">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <span className="text-[1rem] font-semibold text-[#1F1F28]">
                          {item.title}
                        </span>
                        {item.isUnread && (
                          <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">
                            Nouveau
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-8 py-5">
                      <span
                        className={`inline-flex rounded-xl px-3 py-1.5 text-sm font-semibold ${item.category === 'JOB'
                          ? 'bg-[#FFF3DB] text-[#B7791F]'
                          : 'bg-[#DBEAFE] text-[#2563EB]'
                          }`}
                      >
                        {item.category === 'JOB' ? 'Job' : 'Étude'}
                      </span>
                    </td>

                    <td className="px-8 py-5 text-[1rem] text-[#374151]">
                      {fmtDate(item.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-6 py-4">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-lg text-sm font-semibold ${currentPage === 1
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-[#E71C24] text-white hover:bg-[#BF1F25]'
                }`}
            >
              Précédent
            </button>

            <span className="text-sm font-medium text-[#6B7280]">
              Page {currentPage} sur {totalPages}
            </span>

            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-lg text-sm font-semibold ${currentPage === totalPages
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-[#E71C24] text-white hover:bg-[#BF1F25]'
                }`}
            >
              Suivant
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export default function UserDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(null);
  const [publications, setPublications] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    async function load() {
      setLoading(true);

      const [meR, pubsR, settingsR, notifR] = await Promise.all([
        userApi.me(),
        userApi.getPublications?.(new URLSearchParams({ page: 1, limit: 20 })),
        userApi.getSettings?.(),
        userApi.getNotifications?.(new URLSearchParams({ page: 1, limit: 50 })),
      ]);

      if (meR?.ok) setUser(meR.data);
      if (settingsR?.ok) setSettings(settingsR.data);

      if (pubsR?.ok) {
        const rawPubs = pubsR.data?.publications || pubsR.data || [];
        setPublications(rawPubs);
      }

      if (notifR?.ok) {
        const rawNotifs = notifR.data?.notifications || notifR.data || [];
        setNotifications(rawNotifs);
      }

      setLoading(false);
    }

    load();
  }, []);

  const unreadPublicationIds = useMemo(() => {
    return new Set(
      notifications
        .filter(
          (n) =>
            n.type === 'NEW_PUBLICATION' &&
            n.publication_id &&
            (n.is_read === false || n.read === false || n.notification_status?.is_read === false)
        )
        .map((n) => n.publication_id)
    );
  }, [notifications]);

  const publishedPublications = useMemo(() => {
    return [...publications]
      .filter((p) => p.is_published !== false)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map((p) => ({
        ...p,
        isUnread: unreadPublicationIds.has(p.id),
      }));
  }, [publications, unreadPublicationIds]);

  const recentContentPublications = useMemo(() => {
    return publishedPublications.slice(0, 2);
  }, [publishedPublications]);

  const recentOpportunities = useMemo(() => {
    return publishedPublications
      .filter((p) => p.category === 'JOB' || p.category === 'ETUDE')
      .slice(0, 6);
  }, [publishedPublications]);

  return (
    <div
      className="min-h-screen bg-[#F8F8FA] px-6 py-8 md:px-8 lg:px-10"
      style={{
        backgroundImage: "url('/public/background1.png')", // Chemin de l'image d'arrière-plan
        backgroundSize: 'cover', // L'image couvre tout l'écran
        backgroundPosition: 'center', // Centrer l'image
        backgroundRepeat: 'no-repeat', // Empêcher la répétition de l'image
        backgroundAttachment: 'fixed', // Rendre l'arrière-plan fixe


      }}
    >
      <div className="mx-auto max-w-[1500px] space-y-8">
        <DashboardHeader user={user} />

        <QuickAccessCards />

        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          <div className="space-y-8 xl:col-span-9">
            <section>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-[1.9rem] font-bold leading-tight text-[#1F1F28]">
                  Derniers Contenus
                </h2>

                <a
                  href="/Opportunités"
                  className="inline-flex items-center gap-3 text-[1rem] font-semibold text-[#E71C24] transition hover:text-[#BF1F25]"
                >
                  Voir toutes les offres
                  <FontAwesomeIcon icon={faArrowRight} />
                </a>
              </div>

              {loading ? (
                <div className="py-10">
                  <Spinner color="black" size="md" />
                </div>
              ) : (
                <ContentCards
                  publications={recentContentPublications}
                  webinarLink={settings?.webinar_link}
                />
              )}
            </section>

            <OpportunitiesTable rows={recentOpportunities} loading={loading} />
          </div>

          <div className="xl:col-span-3">
            <ConsultationCard consultationLink={settings?.consultation_link} />
          </div>
        </div>
      </div>
    </div>
  );
}