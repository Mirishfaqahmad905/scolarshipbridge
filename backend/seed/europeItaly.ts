import type { UniversityRecord } from '../models/University.js';
import type { ScholarshipRecord } from '../models/Scholarship.js';

// Europe & Italy additions. Every entry links to the institution or
// government official website. Deadlines are next-cycle planning dates;
// applicants must confirm the current call on the official portal.
// Descriptions are original ScholarBridge summaries, not copied calls.
const checked = '2026-12-27';
const uni = (id: string, name: string, country: string, city: string, website: string, subjects: string[]): UniversityRecord => ({
  id, slug: id, name, country, city, website,
  description: `${name} in ${city}, ${country} is listed by ScholarBridge for international students comparing European programs. Check the official university website for current English-taught degrees, tuition, admission requirements, and scholarship calls before applying.`,
  logo: '', bannerImage: '', establishedYear: 0, ranking: 'See official university profile',
  tuitionRange: 'See official university website', scholarshipAvailable: true,
  programs: subjects.map((subject) => ({ id: `${id}-${subject.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, name: subject, degreeLevel: 'Master' as const, duration: 'See official program page', tuition: 'See official program page', language: 'English / local language' })),
  facilities: ['Library', 'Student services', 'International office'], status: 'published',
} as UniversityRecord);

export const europeItalyUniversities: UniversityRecord[] = [
  uni('uni-bologna', 'University of Bologna', 'Italy', 'Bologna', 'https://www.unibo.it/en', ['Computer Science', 'Engineering', 'Economics', 'Medicine']),
  uni('uni-sapienza-rome', 'Sapienza University of Rome', 'Italy', 'Rome', 'https://www.uniroma1.it/en', ['Engineering', 'Medicine', 'Humanities', 'Economics']),
  uni('uni-politecnico-milano', 'Politecnico di Milano', 'Italy', 'Milan', 'https://www.polimi.it/en', ['Engineering', 'Architecture', 'Design']),
  uni('uni-padua', 'University of Padua', 'Italy', 'Padua', 'https://www.unipd.it/en', ['Engineering', 'Medicine', 'Agriculture', 'Psychology']),
  uni('uni-milan', 'University of Milan', 'Italy', 'Milan', 'https://www.unimi.it/en', ['Biotechnology', 'Economics', 'Medicine', 'Law']),
  uni('uni-pisa', 'University of Pisa', 'Italy', 'Pisa', 'https://www.unipi.it/index.php/english', ['Computer Science', 'Engineering', 'Physics', 'Economics']),
  uni('uni-politecnico-torino', 'Politecnico di Torino', 'Italy', 'Turin', 'https://www.polito.it/en', ['Engineering', 'Architecture', 'Computer Science']),
  uni('uni-ca-foscari-venice', "Ca' Foscari University of Venice", 'Italy', 'Venice', 'https://www.unive.it/pag/13526', ['Economics', 'Languages', 'Computer Science', 'Environmental Science']),
  uni('uni-tum', 'Technical University of Munich', 'Germany', 'Munich', 'https://www.tum.de/en', ['Engineering', 'Computer Science', 'Natural Sciences']),
  uni('uni-ku-leuven', 'KU Leuven', 'Belgium', 'Leuven', 'https://www.kuleuven.be/english', ['Engineering', 'Medicine', 'Business', 'Humanities']),
  uni('uni-uppsala', 'Uppsala University', 'Sweden', 'Uppsala', 'https://www.uu.se/en', ['Medicine', 'Natural Sciences', 'Social Sciences']),
  uni('uni-amsterdam', 'University of Amsterdam', 'Netherlands', 'Amsterdam', 'https://www.uva.nl/en', ['Business', 'Social Sciences', 'Computer Science', 'Law']),
  uni('uni-sorbonne', 'Sorbonne University', 'France', 'Paris', 'https://www.sorbonne-universite.fr/en', ['Sciences', 'Medicine', 'Humanities']),
  uni('uni-helsinki', 'University of Helsinki', 'Finland', 'Helsinki', 'https://www.helsinki.fi/en', ['Agriculture', 'Medicine', 'Social Sciences', 'Computer Science']),
];

type S = Partial<ScholarshipRecord> & Pick<ScholarshipRecord, 'id' | 'title' | 'organization' | 'country' | 'officialUrl'>;
const sch = (s: S): ScholarshipRecord => ({
  slug: s.id, city: '', degreeLevel: ['Master'], fundingType: 'Fully Funded', deadline: '2027-03-31',
  status: 'published', verified: true, verifiedBy: 'Mir Ishfaq Ahmad', lastChecked: checked, featured: true,
  description: `${s.title} is listed by ScholarBridge from its official source. This original summary is for discovery only; eligibility, benefits, documents, and the exact closing date are set by ${s.organization} and must be confirmed on the official portal before applying.`,
  shortDescription: `Official-source listing from ${s.organization}. Confirm the current call on the official portal.`,
  benefits: ['See official call for tuition, stipend, and other benefits'],
  requirements: ['See official call for eligibility, documents, and language requirements'],
  howToApply: ['Open the official portal linked from this listing', 'Create an account only on the official portal', 'Upload truthful documents before the official deadline'],
  sourceUrl: s.officialUrl, applicationUrl: s.officialUrl, image: '', author: { name: 'Mir Ishfaq Ahmad', role: 'Editor, ScholarBridge', avatar: '' },
  ...s,
} as ScholarshipRecord);

export const europeItalyScholarships: ScholarshipRecord[] = [
  sch({ id: 'invest-your-talent-italy-2027', title: 'Invest Your Talent in Italy Scholarship 2027', organization: 'Italian Ministry of Foreign Affairs (MAECI)', country: 'Italy', city: 'Various', officialUrl: 'https://investyourtalentapplication.esteri.it/', deadline: '2027-02-28', fundingType: 'Fully Funded' }),
  sch({ id: 'maeci-italy-government-2027', title: 'Italian Government MAECI Scholarship 2027', organization: 'Italian Ministry of Foreign Affairs (MAECI)', country: 'Italy', city: 'Various', officialUrl: 'https://www.esteri.it/en/opportunita/borse-di-studio/', deadline: '2027-06-30', degreeLevel: ['Master', 'PhD'] }),
  sch({ id: 'unibo-action-bologna-2027', title: 'University of Bologna Unibo Action Scholarship 2027', organization: 'University of Bologna', country: 'Italy', city: 'Bologna', officialUrl: 'https://www.unibo.it/en/study/fees-and-scholarships', deadline: '2027-05-31', fundingType: 'Partially Funded' }),
  sch({ id: 'padua-excellence-2027', title: 'University of Padua International Excellence Scholarship 2027', organization: 'University of Padua', country: 'Italy', city: 'Padua', officialUrl: 'https://www.unipd.it/en/scholarships', deadline: '2027-02-28', degreeLevel: ['Bachelor', 'Master'] }),
  sch({ id: 'polimi-merit-2027', title: 'Politecnico di Milano Merit-Based Scholarship 2027', organization: 'Politecnico di Milano', country: 'Italy', city: 'Milan', officialUrl: 'https://www.polimi.it/en/international-prospective-students/laurea-magistrale-equivalent-to-master-of-science/scholarships', deadline: '2027-03-31', fundingType: 'Partially Funded' }),
  sch({ id: 'dsu-tuscany-2027', title: 'DSU Tuscany Regional Scholarship Italy 2027', organization: 'DSU Toscana', country: 'Italy', city: 'Tuscany', officialUrl: 'https://www.dsu.toscana.it/', deadline: '2027-09-30', degreeLevel: ['Bachelor', 'Master', 'PhD'] }),
  sch({ id: 'erasmus-mundus-2027', title: 'Erasmus Mundus Joint Masters Scholarship 2027', organization: 'European Commission', country: 'Europe', city: 'Various EU', officialUrl: 'https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students/erasmus-mundus-joint-masters', deadline: '2027-01-31' }),
  sch({ id: 'daad-epos-germany-2027', title: 'DAAD EPOS Scholarship Germany 2027', organization: 'DAAD', country: 'Germany', city: 'Various', officialUrl: 'https://www.daad.de/en/studying-in-germany/scholarships/', deadline: '2027-10-31', degreeLevel: ['Master', 'PhD'] }),
  sch({ id: 'eiffel-france-2027', title: 'Eiffel Excellence Scholarship France 2027', organization: 'Campus France', country: 'France', city: 'Various', officialUrl: 'https://www.campusfrance.org/en/the-eiffel-excellence-scholarship-program', deadline: '2027-01-31', degreeLevel: ['Master', 'PhD'] }),
  sch({ id: 'stipendium-hungaricum-2027', title: 'Stipendium Hungaricum Scholarship 2027', organization: 'Tempus Public Foundation', country: 'Hungary', city: 'Various', officialUrl: 'https://stipendiumhungaricum.hu/', deadline: '2027-01-31', degreeLevel: ['Bachelor', 'Master', 'PhD'] }),
  sch({ id: 'swedish-institute-2027', title: 'Swedish Institute Scholarship for Global Professionals 2027', organization: 'Swedish Institute', country: 'Sweden', city: 'Various', officialUrl: 'https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/', deadline: '2027-02-28' }),
  sch({ id: 'holland-scholarship-2027', title: 'NL Scholarship (Holland Scholarship) 2027', organization: 'Study in NL / Dutch Ministry of Education', country: 'Netherlands', city: 'Various', officialUrl: 'https://www.studyinnl.org/finances/nl-scholarship', deadline: '2027-02-28', degreeLevel: ['Bachelor', 'Master'], fundingType: 'Partially Funded' }),
  sch({ id: 'vlir-uos-belgium-2027', title: 'VLIR-UOS Scholarship Belgium 2027', organization: 'VLIR-UOS', country: 'Belgium', city: 'Various', officialUrl: 'https://www.vliruos.be/en/scholarships', deadline: '2027-02-28' }),
  sch({ id: 'nawa-poland-2027', title: 'NAWA Banach Scholarship Poland 2027', organization: 'Polish National Agency for Academic Exchange (NAWA)', country: 'Poland', city: 'Various', officialUrl: 'https://nawa.gov.pl/en/', deadline: '2027-03-31' }),
  sch({ id: 'romania-government-2027', title: 'Romanian Government Scholarship 2027', organization: 'Romanian Ministry of Foreign Affairs', country: 'Romania', city: 'Various', officialUrl: 'https://www.mae.ro/en/node/10251', deadline: '2027-03-31', degreeLevel: ['Bachelor', 'Master', 'PhD'] }),
];
