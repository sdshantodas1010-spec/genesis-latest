/* GENESIS 22: Ultra Pro Max Student Profile & Batch Directory (#profileMount) */
(function () {
  'use strict';

  const DRAFT_KEY = 'geb_profile_draft_v2';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeImgUrl = u => {
    const s = String(u == null ? '' : u).trim();
    return (/^\/(?!\/)/.test(s) || /^https?:\/\//i.test(s)) ? s : '';
  };
  const safeHref = u => {
    const s = String(u == null ? '' : u).trim();
    return /^https?:\/\//i.test(s) ? s : '';
  };
  const bnNum = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const getLang = () => (window.GEBShell && typeof window.GEBShell.getLang === 'function' ? window.GEBShell.getLang() : 'en');
  const toast = m => (window.__gebToast ? window.__gebToast(m) : null);
  function formatFbErr(err, fallbackBn, fallbackEn) {
    const isBn = getLang() === 'bn';
    const raw = String((err && (err.code || err.message)) || err || '');
    const host = (typeof location !== 'undefined' && location.hostname) ? location.hostname : '';
    if (/unauthorized-domain/i.test(raw)) {
      return isBn
        ? `এই ডোমেইন (${host}) Firebase Authentication → Authorized domains-এ যুক্ত নেই`
        : `Domain (${host}) is not listed in Firebase Authentication → Authorized domains`;
    }
    if (/popup-blocked/i.test(raw)) {
      return isBn ? 'ব্রাউজার পপআপ ব্লক করেছে — পপআপ অনুমতি দিয়ে আবার চেষ্টা করুন' : 'Sign-in popup was blocked by the browser';
    }
    if (/popup-closed-by-user|cancelled-popup-request/i.test(raw)) {
      return isBn ? 'Google সাইন-ইন পপআপ বন্ধ করা হয়েছে' : 'Google sign-in popup was closed';
    }
    if (/quota/i.test(raw)) {
      return isBn ? 'Firestore দৈনিক কোটা পূর্ণ হয়েছে — আগামীকাল রিসেট হবে' : 'Firestore daily quota exceeded';
    }
    if (/permission|insufficient/i.test(raw)) {
      return isBn ? 'Firebase রুলস/অনুমতি মেলেনি (Missing or insufficient permissions)' : 'Missing or insufficient Firebase permissions';
    }
    if (/network|offline|unavailable/i.test(raw)) {
      return isBn ? 'নেটওয়ার্ক বা Firebase সংযোগ পাওয়া যাচ্ছে না' : 'Network or Firebase connection unavailable';
    }
    return isBn ? fallbackBn : fallbackEn;
  }

  const EYE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20"/></svg>';
  const LOCK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>';

  const SECTORS = [
    { id: 'identity', ix: '01', en: 'Identity & Health', bn: 'পরিচয় ও স্বাস্থ্য', descEn: 'Google auto-filled identity, NID consent, blood bank & health records.', descBn: 'নাম, ছবি, জন্মতারিখ, NID, রক্তদান, চশমা, টিকা ও স্বাস্থ্য তথ্য।', keywords: 'name nickname photo gender dob age zodiac reg registration nid religion blood donation hospital height weight glasses spectacles vaccine passport driving license' },
    { id: 'contact', ix: '02', en: 'Contact & Family', bn: 'যোগাযোগ ও পরিবার', descEn: 'Phone, WhatsApp, emergency friend/family contact, and guardian info.', descBn: 'ফোন, হোয়াটসঅ্যাপ, জরুরি নম্বর ও অভিভাবকের তথ্য।', keywords: 'phone whatsapp emergency relation guardian father mother profession siblings birth order relatives sylhet' },
    { id: 'residence', ix: '03', en: 'Sylhet & Travel Route', bn: 'সিলেট আবাসন ও যাতায়াত', descEn: 'Sylhet area, hall/mess, 64 districts travel route, commute & inter-district buses.', descBn: 'সিলেটের এলাকা, হল/মেস, নিজ জেলা, ঢাকা হয়ে যাতায়াত রুট ও বাস তালিকা।', keywords: 'sylhet area ambarkhana hall mess residence home district 64 dhaka previous commute bus route toyez hanif ena shyamoli romar' },
    { id: 'education', ix: '04', en: 'Education & Alternate', bn: 'শিক্ষা ও বিকল্প পছন্দ', descEn: 'School/college history, auto-filled SUST info, and alternate BD university choice.', descBn: 'স্কুল-কলেজ, SUST তথ্য ও GEB ছাড়া অন্য বিশ্ববিদ্যালয়/বিষয় পছন্দ।', keywords: 'primary high school college version psc jsc ssc hsc science sust geb session university subject alternate' },
    { id: 'academics', ix: '05', en: 'Academics, Tuition & Tech', bn: 'পড়াশোনা, টিউশন ও স্কিল', descEn: '1-1 & 1-2 strong courses, conditional tuition details, research & software skills.', descBn: '১-১ ও ১-২ কোর্স, টিউশন তথ্য, রিসার্চ আগ্রহ ও সফটওয়্যার দক্ষতা।', keywords: 'strong courses 1-1 1-2 help tuition teaching interested research topic thesis supervisor teacher olympiad achievement laptop software word excel python r bioedit mega country ielts gre bcs language' },
    { id: 'biotech', ix: '06', en: 'Clubs, Biotech & Safety', bn: 'ক্লাব, বায়োটেক ও সেফটি', descEn: 'Batch role, authentic SUST clubs, jersey choice, favorite microbes & allergies.', descBn: 'ব্যাচ দায়িত্ব, SUST ক্লাব, জার্সি, প্রিয় জীবাণু, আড্ডা ও অ্যালার্জি।', keywords: 'batch role cr supportive friend skill graphics video coding club nongor svs research international relations jersey tshirt rename bacteria ecoli virus fungus scientist hangout tong food sylhet places sleep allergy asthma migraine volunteer' },
    { id: 'sports', ix: '07', en: 'Sports, Culture & Links', bn: 'খেলা, সংস্কৃতি ও লিংক', descEn: 'Conditional sports & cricket roles, cultural talents, e-sports, hobbies & multi-links.', descBn: 'খেলাধুলা, ক্রিকেট ব্যাটার/বোলার/অলরাউন্ডার, সাংস্কৃতিক প্রতিভা, ই-স্পোর্টস ও লিংক।', keywords: 'sports interested cricket batter bowler allrounder spin fast arm football swimming badminton chess cultural singing dancing esports none hobby movie book song facebook instagram twitter linkedin portfolio github kaggle leetcode links' },
    { id: 'signature', ix: '08', en: 'Digital Signature', bn: 'ডিজিটাল স্বাক্ষর', descEn: 'Draw your touch/mouse vector signature for batch forms & records.', descBn: 'টাচ বা মাউস দিয়ে আপনার ভেক্টর স্বাক্ষর আঁকুন।', keywords: 'signature touch canvas draw svg sign' }
  ];

  const SECTOR_FIELD_MAP = {
    identity: ['fullName', 'nickname', 'photoURL', 'gender', 'dob', 'regNumber', 'provideNid', 'nidNumber', 'religion', 'bloodGroup', 'totalBloodDonations', 'lastBloodDonation', 'willingToDonateBlood', 'nearestHospital', 'nearestHospitalCustom', 'height', 'weight', 'wearsGlasses', 'leftEyePower', 'rightEyePower', 'passportStatus', 'drivingLicense', 'vaccines'],
    contact: ['phone', 'whatsapp', 'emergencyContact', 'emergencyRelation', 'emergencyRelationCustom', 'guardianContact', 'guardianRelation', 'fatherName', 'fatherProfession', 'fatherProfessionCustom', 'motherName', 'motherProfession', 'motherProfessionCustom', 'siblingsCount', 'birthOrder', 'relativesInSylhet', 'relativesInSylhetDetails'],
    residence: ['presentDistrict', 'sylhetArea', 'sylhetAreaCustom', 'residenceType', 'hallOrMessName', 'homeDistrict', 'previousDistrict', 'campusCommute', 'travelRoute', 'viaDhakaDistrict', 'travelRouteCustom', 'commonBuses'],
    education: ['presentInstitution', 'department', 'session', 'yearSemester', 'primarySchool', 'pscResult', 'highSchool', 'schoolVersion', 'jscResult', 'sscGroup', 'sscResult', 'collegeName', 'collegeVersion', 'hscGroup', 'hscResult', 'altUniversity', 'altUniversityCustom', 'altSubject', 'altSubjectCustom'],
    academics: ['tuitionStatus', 'tuitionArea', 'tuitionClass', 'tuitionSubjects', 'tuitionPrefClass', 'tuitionPrefArea', 'tuitionSubScope', 'tuitionSpecificSubjects', 'strongCourses', 'helpAreas', 'researchFields', 'researchTopic', 'thesisSupervisor', 'thesisSupervisorCustom', 'achievements', 'achievementDetails', 'hasLaptop', 'targetCountry', 'targetCountryCustom', 'competitiveExams', 'languagesKnown', 'softwareSkills'],
    biotech: ['batchRole', 'emergencyVolunteer', 'practicalSkills', 'sustClubs', 'tshirtSize', 'interestedInJersey', 'jerseyName', 'jerseyNumber', 'deptRename', 'deptRenameCustom', 'favBacteria', 'favBacteriaCustom', 'favVirus', 'favVirusCustom', 'favFungus', 'favFungusCustom', 'favScientist', 'favScientistCustom', 'favHangout', 'favHangoutCustom', 'favFoodSust', 'sleepSchedule', 'foodAllergies', 'foodAllergiesCustom', 'medicalConditions', 'medicalConditionsCustom', 'sylhetVisited'],
    sports: ['interestedInSports', 'cricketRole', 'cricketBattingPos', 'partTimeBowler', 'partTimeBowlingStyle', 'cricketBowlerType', 'cricketBowlingArm', 'footballPosition', 'sportsRatings', 'culturalRatings', 'esports', 'esportsId', 'hobbies', 'favMovie', 'favBookSeries', 'favSong', 'shareTechSocialLinks', 'facebookUrl', 'instagramUrl', 'twitterUrl', 'linkedinUrl', 'portfolioUrl', 'githubUrl', 'kaggleUrl', 'leetcodeUrl', 'extraLinks'],
    signature: ['svgPath']
  };

  const DISTRICTS_64 = [
    'Bagerhat', 'Bandarban', 'Barguna', 'Barishal', 'Bhola', 'Bogura', 'Brahmanbaria', 'Chandpur',
    'Chapainawabganj', 'Chattogram', 'Chuadanga', "Cox's Bazar", 'Cumilla', 'Dhaka', 'Dinajpur', 'Faridpur',
    'Feni', 'Gaibandha', 'Gazipur', 'Gopalganj', 'Habiganj', 'Jamalpur', 'Jashore', 'Jhalokathi',
    'Jhenaidah', 'Joypurhat', 'Khagrachari', 'Khulna', 'Kishoreganj', 'Kurigram', 'Kushtia', 'Lakshmipur',
    'Lalmonirhat', 'Madaripur', 'Magura', 'Manikganj', 'Meherpur', 'Moulvibazar', 'Munshiganj', 'Mymensingh',
    'Naogaon', 'Narail', 'Narayanganj', 'Narsingdi', 'Natore', 'Netrokona', 'Nilphamari', 'Noakhali',
    'Pabna', 'Panchagarh', 'Patuakhali', 'Pirojpur', 'Rajbari', 'Rajshahi', 'Rangamati', 'Rangpur',
    'Satkhira', 'Shariatpur', 'Sherpur', 'Sirajganj', 'Sunamganj', 'Sylhet', 'Tangail', 'Thakurgaon'
  ];

  const SYLHET_AREAS = [
    'Campus Hall (SUST)', 'Ambarkhana', 'Subidbazar', 'Modina Market', 'Akhalia', 'Kumarpara', 'Shibgonj',
    'Tilagor', 'Eidgah', 'Zindabazar', 'Chouhatta', 'Rikabibazar', 'Bondor Bazar', 'Shahjalal Upashahar',
    'Pathantula', 'Lakkatura', 'Topobon', 'Mirabazar', 'Lamabazar', 'Bagbari', 'Surma Gate', 'Tukerbazar',
    'Kazitula', 'Dargah Gate', 'Noyashorok', 'Custom'
  ];

  const BD_UNIVERSITIES = [
    'University of Dhaka (DU)', 'BUET', 'Jahangirnagar University (JU)', 'University of Chittagong (CU)',
    'University of Rajshahi (RU)', 'Khulna University (KU)', 'Bangladesh Agricultural University (BAU)',
    'Dhaka Medical College (DMC)', 'Sir Salimullah Medical College (SSMC)', 'Shaheed Suhrawardy Medical College',
    'Chittagong Medical College (CMC)', 'Rajshahi Medical College (RMC)', 'Sylhet MAG Osmani Medical College',
    'Mymensingh Medical College', 'Jagannath University (JnU)', 'KUET', 'RUET', 'CUET', 'BUTEX',
    'Bangladesh University of Professionals (BUP)', 'MIST', 'IUT', 'SUST (Different Dept)',
    'Sylhet Agricultural University (SAU)', 'Gazipur Agricultural University (BSMRAU)',
    'Sher-e-Bangla Agricultural University (SAU Dhaka)', 'Noakhali Science & Tech University (NSTU)',
    'Jessore Univ of Science & Tech (JUST)', 'Mawlana Bhashani Science & Tech Univ (MBSTU)',
    'Hajee Mohammad Danesh Science & Tech Univ (HSTU)', 'Pabna Univ of Science & Tech (PUST)',
    'Comilla University (CoU)', 'Begum Rokeya University (BRUR)', 'Islamic University (IU)',
    'University of Barishal', 'Jatiya Kabi Kazi Nazrul Islam University', 'Khulna Agricultural University',
    'Bangabandhu Sheikh Mujib Medical University (BSMMU)', 'BRAC University', 'North South University (NSU)',
    'Independent University, Bangladesh (IUB)', 'East West University (EWU)', 'AIUB', 'UIU',
    'Ahsanullah Univ of Science & Technology (AUST)', 'Daffodil International University (DIU)',
    'University of Asia Pacific (UAP)', 'Stamford University', 'Southeast University',
    'Leading University (Sylhet)', 'Metropolitan University (Sylhet)', 'Sylhet International University',
    'Custom'
  ];

  const BD_SUBJECTS = [
    'MBBS / Medicine', 'BDS / Dental', 'Computer Science & Engineering (CSE)', 'Software Engineering (SWE)',
    'Electrical & Electronic Engineering (EEE)', 'Civil Engineering', 'Mechanical Engineering',
    'Chemical Engineering', 'Architecture', 'Biochemistry & Molecular Biology', 'Microbiology',
    'Pharmacy', 'Genetic Engineering & Biotechnology', 'Biotechnology', 'Botany', 'Zoology',
    'Chemistry', 'Physics', 'Mathematics', 'Statistics & Data Science', 'Environmental Science',
    'Forestry & Environmental Science', 'Food Engineering & Tea Technology', 'Agriculture',
    'Veterinary Medicine', 'Fisheries', 'IPE', 'Petroleum & Mining Engineering (PME)',
    'BBA / Finance / Marketing', 'Economics', 'Law (LLB)', 'English', 'International Relations (IR)',
    'Public Administration', 'Sociology', 'Anthropology', 'Robotics & Mechatronics', 'Nuclear Engineering',
    'Custom'
  ];

  // Authentic SUST Clubs (removed Swapnotthan, Dhruvo, Aaj Mukto Moncho; added Nongor, SVS, SUST IR Club, SUST Research Club, etc.)
  const SUST_CLUBS = [
    'GEB Biotech Club', 'Nongor (নোঙর)', 'SVS (SUST Voluntary Society)',
    'SUST International Relations Club', 'SUST Research Club', 'SUST Science Arena',
    'Kin (কিন)', 'SUST Debating Society (SUSTDS)', 'SUST Photographic Association (SUSTPA)',
    'Rim Literary Society', 'Sikor (শিকড়)', 'Dik Theatre (দিক থিয়েটার)',
    'SUST Career Club', 'SUST Robotics Club', 'IEEE SUST Student Branch',
    'SUST Sports Club', 'Tourist Club SUST', 'SUST Film Society',
    'Shahjalal University Press Club', 'Badhan / Blood Donation Club',
    'Rover Scout SUST', 'SUST Nature Conservation Initiative'
  ];

  const PRACTICAL_SKILLS = [
    'Graphics Design', 'Video Editing', 'Vibe Coding / Web Dev', 'Photoshoot / Photography',
    'Social Media Management', 'Debating', 'Content Writing', 'Anchoring / Hosting',
    'Event Management', 'Poster & Banner Design', 'Presentation Design', 'Illustration / Sketching'
  ];

  const RESEARCH_FIELDS = [
    'Microbiology', 'Molecular Genetics', 'Immunology', 'Bioinformatics & Computational Biology',
    'Cancer Biology & Oncology', 'Plant Biotechnology', 'Animal & Fisheries Biotech',
    'Vaccine & Drug Discovery', 'Enzyme Technology', 'Stem Cell & Regenerative Medicine',
    'CRISPR & Genome Editing', 'Synthetic Biology', 'Environmental & Waste Biotech',
    'Food & Fermentation Biotech', 'Forensic & Molecular Diagnostics'
  ];

  const SYLHET_PLACES = [
    'Jaflong', 'Ratargul Swamp Forest', 'Bisnakandi', 'Sada Pathor (Bholaganj)', 'Lalakhal',
    'Sreemangal / Lawachara', 'Hakaluki Haor', 'Tanguar Haor', 'Pangthumai', 'Lovachora',
    'Malnicherra Tea Estate', 'Hazrat Shahjalal Mazar', 'Keen Bridge & Ali Amjad Clock',
    'Tilagar Eco Park', 'SUST Shaheed Minar & Hills'
  ];

  const HOBBIES = [
    'Gaming', 'Reading Books', 'Travelling', 'Photography', 'Coding / Tech', 'Watching Movies & Anime',
    'Listening to Music', 'Gardening', 'Cooking', 'Fitness / Gym', 'Drawing / Art', 'Writing', 'Cycling'
  ];

  const ESPORTS = [
    "None / Don't Play", 'eFootball / PES', 'Free Fire', 'Chess.com / Lichess', 'PUBG Mobile',
    'Valorant', 'EA FC / FIFA', 'Ludo King', 'Call of Duty Mobile', 'Clash of Clans', 'Mobile Legends'
  ];

  const VACCINES = [
    'COVID-19 (Pfizer)', 'COVID-19 (Moderna)', 'COVID-19 (AstraZeneca)', 'COVID-19 (Sinopharm)',
    'COVID-19 (Sinovac)', 'Hepatitis B', 'Tetanus (TT)', 'Typhoid', 'BCG', 'Rabies'
  ];

  const BUS_SERVICES = [
    'Toyez', 'Romar', 'Hanif', 'Ena', 'Shyamoli', 'London Express', 'Green Line', 'Soudia',
    'Unique', 'Mitali', 'Al-Mobaraka', 'Mamun', 'Tisha', 'Saintmartin', 'Train (Parabat/Upaban/Kalni)'
  ];

  const BACTERIA_LIST = [
    'Escherichia coli (E. coli)', 'Staphylococcus aureus', 'Bacillus subtilis', 'Pseudomonas aeruginosa',
    'Lactobacillus acidophilus', 'Streptomyces coelicolor', 'Thermus aquaticus',
    'Agrobacterium tumefaciens', 'Vibrio cholerae', 'Mycobacterium tuberculosis', 'Custom'
  ];

  const VIRUS_LIST = [
    'Bacteriophage T4', 'Lambda Phage', 'SARS-CoV-2', 'Tobacco Mosaic Virus (TMV)', 'Influenza A',
    'HIV-1', 'Adenovirus', 'Herpes Simplex Virus', 'Rabies Virus', 'Ebola Virus', 'Custom'
  ];

  const FUNGUS_LIST = [
    'Saccharomyces cerevisiae', 'Penicillium notatum', 'Aspergillus niger', 'Neurospora crassa',
    'Candida albicans', 'Agaricus bisporus', 'Trichoderma harzianum', 'Fusarium oxysporum', 'Custom'
  ];

  const SCIENTISTS = [
    'Gregor Mendel', 'Rosalind Franklin', 'Jennifer Doudna', 'Emmanuelle Charpentier', 'Kary Mullis',
    'James Watson', 'Francis Crick', 'Louis Pasteur', 'Alexander Fleming', 'Charles Darwin',
    'Barbara McClintock', 'Tu Youyou', 'Dr. Maqsudul Alam', 'Jagadish Chandra Bose',
    'Satyendra Nath Bose', 'Frederick Sanger', 'Custom'
  ];

  const BATCH_ROLES = [
    'Supportive Friend', 'CR (Class Representative)', 'Assistant CR', 'Sports Secretary',
    'Cultural Secretary', 'Blood Bank Coordinator', 'Tech & Media Lead',
    'Tour & Picnic Coordinator', 'Library & Notes Coordinator'
  ];

  // Proper dignified English growth-focused scales (no "Parina", no "In Future Try Korbo")
  const GROWTH_TIERS_SW = ['Will Try in Future', 'Basic', 'Intermediate', 'Proficient'];
  const GROWTH_TIERS_TALENT = ['Will Try in Future', 'Beginner', 'Intermediate', 'Skilled'];

  const SOFTWARE_TOOLS = [
    'MS Word', 'MS Excel', 'MS PowerPoint', 'Python', 'R Programming', 'BioEdit', 'MEGA',
    'PyMOL', 'SPSS', 'SnapGene', 'ImageJ', 'Canva / Figma', 'LaTeX'
  ];

  const SPORTS_ACTIVITIES = [
    'Swimming', 'Badminton', 'Table Tennis', 'Chess', 'Volleyball', 'Carrom', 'Athletics / Sprint', 'Cycling'
  ];

  const CULTURAL_TALENTS = [
    'Singing', 'Dancing', 'Acting', 'Recitation', 'Anchoring', 'Sketching / Painting', 'Photography', 'Musical Instrument'
  ];

  const GEB_FACULTY = [
    'Dr. Md. Abdullah Al Mamun (Head)', 'Dr Md Abul Kalam Azad', 'Md Shamsul Haque Prodhan, PhD',
    'Dr S M Abu Sayem', 'Dr Md Kamrul Islam', 'Dr. Md. Faruque Miah', 'Dr Mohammad Jakir Hosen',
    'Dr. Md Jahangir Alam', 'Dr. Mohammad Zahangir Alam', 'Asif Iqbal, Ph.D.', 'Md Asraful Jahan, PhD',
    'Md Shakhinur Islam Mondal, PhD', 'Dr. Md Ashrafuzzaman', 'Anindita Chakraborty, PhD',
    'Dr. Gokul Chandra Biswas', 'Md Jahangir Alam, PhD', 'Zobada Kanak Khan', 'Dr. Md Javed Foysal',
    'Md Hazrat Ali', 'Ziaul Faruque Joy', 'Md Toasin Hossain Aunkor', 'Asif Mahmud',
    'G. M. Nurnabi Azad Jewel', 'Musammat Kulsuma Begum', 'Custom'
  ];

  // Strictly 1st Year 1st Semester (1-1) & 1st Year 2nd Semester (1-2) courses only!
  function getFirstYearCourseList() {
    const D = window.GEB_D || {};
    const out = [];
    if (Array.isArray(D.curriculum)) {
      D.curriculum
        .filter(sem => sem && sem.y === 1 && (sem.s === 1 || sem.s === 2))
        .forEach(sem => {
          const tag = sem.s === 1 ? '1-1' : '1-2';
          (sem.courses || []).forEach(c => {
            out.push(`[${tag}] ${c.code} · ${c.title}`);
          });
        });
    }
    if (!out.length) {
      return [
        '[1-1] GEB 0512 1121 · Intro to GEB', '[1-1] ANS 0511 1123 · Animal Sciences',
        '[1-1] PLS 0511 1125 · Plant Science & Physiology', '[1-1] MCB 0511 1127 · Basic Microbiology',
        '[1-1] CHE 0531 1101J · General Chemistry', '[1-2] GEB 0512 1231 · Basic Biochemistry',
        '[1-2] GEB 0512 1233 · Cytology', '[1-2] GEB 0512 1235 · Principles of Genetics',
        '[1-2] CSE 0613 1206J · Python Programming Lab', '[1-2] ENG 0231 1201J · English Communication',
        '[1-2] SCW 0417 1201J · Industrial Relations & HRM'
      ];
    }
    return out;
  }

  function calcAgeAndZodiac(dobStr) {
    if (!dobStr || !/^\d{4}-\d{2}-\d{2}$/.test(dobStr)) {
      return { ageEn: 'Set Date of Birth', ageBn: 'জন্মতারিখ দিন', zodiacEn: '—', zodiacBn: '—' };
    }
    const dob = new Date(dobStr + 'T00:00:00');
    if (Number.isNaN(dob.getTime())) {
      return { ageEn: 'Invalid date', ageBn: 'সঠিক তারিখ দিন', zodiacEn: '—', zodiacBn: '—' };
    }
    const now = new Date();
    let years = now.getFullYear() - dob.getFullYear();
    let months = now.getMonth() - dob.getMonth();
    if (now.getDate() < dob.getDate()) months -= 1;
    if (months < 0) { years -= 1; months += 12; }
    if (years < 0) { years = 0; months = 0; }

    const m = dob.getMonth() + 1;
    const d = dob.getDate();
    const signs = [
      ['Capricorn', 'মকর', 1, 19], ['Aquarius', 'কুম্ভ', 2, 18], ['Pisces', 'মীন', 3, 20],
      ['Aries', 'মেষ', 4, 19], ['Taurus', 'বৃষ', 5, 20], ['Gemini', 'মিথুন', 6, 20],
      ['Cancer', 'কর্কট', 7, 22], ['Leo', 'সিংহ', 8, 22], ['Virgo', 'কন্যা', 9, 22],
      ['Libra', 'তুলা', 10, 22], ['Scorpio', 'বৃশ্চিক', 11, 21], ['Sagittarius', 'ধনু', 12, 21],
      ['Capricorn', 'মকর', 12, 31]
    ];
    let z = signs[0];
    for (const s of signs) {
      if (m < s[2] || (m === s[2] && d <= s[3])) { z = s; break; }
    }
    return {
      ageEn: `${years} yrs, ${months} mos`,
      ageBn: `${bnNum(years)} বছর, ${bnNum(months)} মাস`,
      zodiacEn: z[0],
      zodiacBn: z[1]
    };
  }

  function buildDefaultFieldVisibility(sectorVis) {
    const fv = {};
    Object.keys(SECTOR_FIELD_MAP).forEach(sec => {
      const def = sectorVis[sec] || 'private';
      SECTOR_FIELD_MAP[sec].forEach(k => {
        if (sec === 'identity' && k === 'nidNumber') fv[`${sec}.${k}`] = 'private';
        else fv[`${sec}.${k}`] = def;
      });
    });
    return fv;
  }

  function createDefaultProfile(user) {
    const swMap = {};
    SOFTWARE_TOOLS.forEach(t => { swMap[t] = 'Will Try in Future'; });
    const spMap = {};
    SPORTS_ACTIVITIES.forEach(s => { spMap[s] = 'Will Try in Future'; });
    const cuMap = {};
    CULTURAL_TALENTS.forEach(c => { cuMap[c] = 'Will Try in Future'; });

    const visibility = {
      identity: 'public',
      contact: 'private',
      residence: 'public',
      education: 'public',
      academics: 'public',
      biotech: 'public',
      sports: 'public',
      signature: 'private'
    };

    return {
      hideFromDirectory: false,
      visibility,
      fieldVisibility: buildDefaultFieldVisibility(visibility),
      identity: {
        fullName: user?.displayName || '',
        nickname: '',
        photoURL: safeImgUrl(user?.photoURL),
        gender: '',
        dob: '',
        regNumber: '',
        provideNid: 'No',
        nidNumber: '',
        religion: 'Islam',
        bloodGroup: '',
        totalBloodDonations: 0,
        lastBloodDonation: '',
        willingToDonateBlood: 'Yes',
        nearestHospital: 'Sylhet MAG Osmani Medical College Hospital',
        nearestHospitalCustom: '',
        height: '',
        weight: '',
        wearsGlasses: 'No',
        leftEyePower: '',
        rightEyePower: '',
        vaccines: [],
        passportStatus: 'Will Apply Soon',
        drivingLicense: 'Planning Soon'
      },
      contact: {
        phone: '',
        whatsapp: '',
        emergencyContact: '',
        emergencyRelation: 'Hall Friend',
        emergencyRelationCustom: '',
        guardianContact: '',
        guardianRelation: 'Father',
        fatherName: '',
        fatherProfession: 'Service Holder',
        fatherProfessionCustom: '',
        motherName: '',
        motherProfession: 'Homemaker',
        motherProfessionCustom: '',
        siblingsCount: '',
        birthOrder: '1st (Eldest)',
        relativesInSylhet: 'No',
        relativesInSylhetDetails: ''
      },
      residence: {
        presentDistrict: 'Sylhet',
        sylhetArea: 'Ambarkhana',
        sylhetAreaCustom: '',
        residenceType: 'Mess',
        hallOrMessName: '',
        homeDistrict: '',
        previousDistrict: '',
        campusCommute: 'SUST Bus',
        travelRoute: 'Sylhet → Dhaka → Select District',
        viaDhakaDistrict: '',
        travelRouteCustom: '',
        commonBuses: []
      },
      education: {
        primarySchool: '',
        highSchool: '',
        schoolVersion: 'Bangla Version',
        pscResult: '',
        jscResult: '',
        sscGroup: 'Science',
        sscResult: '',
        collegeName: '',
        collegeVersion: 'Bangla Version',
        hscGroup: 'Science',
        hscResult: '',
        presentInstitution: 'Shahjalal University of Science and Technology, Sylhet',
        department: 'GEB (Genetic Engineering and Biotechnology)',
        session: '2025-26',
        yearSemester: '1st Year, 2nd Semester',
        altUniversity: '',
        altUniversityCustom: '',
        altSubject: '',
        altSubjectCustom: ''
      },
      academics: {
        tuitionStatus: 'Interested in Tuition',
        tuitionArea: '',
        tuitionClass: '',
        tuitionSubjects: '',
        tuitionPrefClass: '',
        tuitionPrefArea: '',
        tuitionSubScope: 'All Science Subjects',
        tuitionSpecificSubjects: [],
        strongCourses: [],
        helpAreas: [],
        researchFields: [],
        researchTopic: '',
        thesisSupervisor: '',
        thesisSupervisorCustom: '',
        achievements: [],
        achievementDetails: '',
        hasLaptop: 'Yes',
        softwareSkills: swMap,
        targetCountry: 'USA',
        targetCountryCustom: '',
        competitiveExams: [],
        languagesKnown: ['Bangla', 'English']
      },
      biotech: {
        batchRole: 'Supportive Friend',
        emergencyVolunteer: 'Yes, Ready to Help Anytime',
        practicalSkills: [],
        sustClubs: ['GEB Biotech Club'],
        tshirtSize: 'L',
        interestedInJersey: 'Yes',
        jerseyName: '',
        jerseyNumber: '',
        deptRename: 'Biotechnology and Genetic Engineering',
        deptRenameCustom: '',
        favBacteria: 'Escherichia coli (E. coli)',
        favBacteriaCustom: '',
        favVirus: 'Bacteriophage T4',
        favVirusCustom: '',
        favFungus: 'Saccharomyces cerevisiae',
        favFungusCustom: '',
        favScientist: 'Gregor Mendel',
        favScientistCustom: '',
        favHangout: 'E-Tong',
        favHangoutCustom: '',
        favFoodSust: '',
        sylhetVisited: [],
        sleepSchedule: 'Balanced (12 AM – 7 AM)',
        foodAllergies: 'None Known',
        foodAllergiesCustom: '',
        medicalConditions: 'None Known',
        medicalConditionsCustom: ''
      },
      sports: {
        interestedInSports: 'Yes',
        cricketRole: 'Batter',
        cricketBattingPos: 'Middle Order (4–6)',
        partTimeBowler: 'No',
        partTimeBowlingStyle: 'Right-Arm Medium',
        cricketBowlerType: 'Fast Bowler',
        cricketBowlingArm: 'Right-Arm',
        footballPosition: 'Central Midfielder',
        sportsRatings: spMap,
        culturalRatings: cuMap,
        esports: [],
        esportsId: '',
        hobbies: [],
        favMovie: '',
        favBookSeries: '',
        favSong: '',
        shareTechSocialLinks: 'Yes',
        facebookUrl: '',
        instagramUrl: '',
        twitterUrl: '',
        linkedinUrl: '',
        portfolioUrl: '',
        githubUrl: '',
        kaggleUrl: '',
        leetcodeUrl: '',
        extraLinks: []
      },
      signature: {
        svgPath: '',
        width: 420,
        height: 140,
        strokeCount: 0,
        updatedAt: ''
      }
    };
  }

  function normalizeOldTier(val, isSw) {
    if (!val) return 'Will Try in Future';
    if (val === 'In Future Try Korbo') return 'Will Try in Future';
    if (!isSw) {
      if (val === 'Kom Pare') return 'Beginner';
      if (val === 'Medium Pare') return 'Intermediate';
      if (val === 'Valo Pare') return 'Skilled';
    } else {
      if (val === 'Medium') return 'Intermediate';
      if (val === 'Good') return 'Proficient';
    }
    return val;
  }

  function mergeProfile(base, loaded, user) {
    const out = createDefaultProfile(user);
    if (!loaded || typeof loaded !== 'object') return out;
    out.hideFromDirectory = Boolean(loaded.hideFromDirectory);
    if (loaded.visibility) Object.assign(out.visibility, loaded.visibility);
    out.fieldVisibility = buildDefaultFieldVisibility(out.visibility);
    if (loaded.fieldVisibility && typeof loaded.fieldVisibility === 'object') {
      Object.assign(out.fieldVisibility, loaded.fieldVisibility);
    }
    ['identity', 'contact', 'residence', 'education', 'academics', 'biotech', 'sports', 'signature'].forEach(sec => {
      if (loaded[sec] && typeof loaded[sec] === 'object') {
        out[sec] = Object.assign({}, out[sec], loaded[sec]);
      }
    });
    if (loaded.academics?.softwareSkills) {
      const sw = Object.assign({}, out.academics.softwareSkills, loaded.academics.softwareSkills);
      Object.keys(sw).forEach(k => { sw[k] = normalizeOldTier(sw[k], true); });
      out.academics.softwareSkills = sw;
    }
    if (loaded.sports?.sportsRatings) {
      const sp = Object.assign({}, out.sports.sportsRatings, loaded.sports.sportsRatings);
      Object.keys(sp).forEach(k => { sp[k] = normalizeOldTier(sp[k], false); });
      out.sports.sportsRatings = sp;
    }
    if (loaded.sports?.culturalRatings) {
      const cu = Object.assign({}, out.sports.culturalRatings, loaded.sports.culturalRatings);
      Object.keys(cu).forEach(k => { cu[k] = normalizeOldTier(cu[k], false); });
      out.sports.culturalRatings = cu;
    }
    if (!out.identity.fullName && user?.displayName) out.identity.fullName = user.displayName;
    if (!out.identity.photoURL && user?.photoURL) out.identity.photoURL = safeImgUrl(user.photoURL);
    else out.identity.photoURL = safeImgUrl(out.identity.photoURL);
    if (!out.residence.presentDistrict) out.residence.presentDistrict = 'Sylhet';
    if (!out.education.sscGroup) out.education.sscGroup = 'Science';
    if (!out.education.hscGroup) out.education.hscGroup = 'Science';
    if (!out.education.presentInstitution) out.education.presentInstitution = 'Shahjalal University of Science and Technology, Sylhet';
    if (!out.education.department) out.education.department = 'GEB (Genetic Engineering and Biotechnology)';
    if (!out.education.session) out.education.session = '2025-26';
    if (!out.education.yearSemester) out.education.yearSemester = '1st Year, 2nd Semester';
    if (!out.biotech.batchRole) out.biotech.batchRole = 'Supportive Friend';
    // Strip removed clubs if carried from older draft
    if (Array.isArray(out.biotech.sustClubs)) {
      out.biotech.sustClubs = out.biotech.sustClubs.filter(c => !/Swapnotthan|Dhruvo|Aaj Mukto Moncho/i.test(c));
    }
    return out;
  }

  const DIR_CACHE_KEY = 'geb_dir_offline_cache_v1';
  const PROFILE_BRIDGE_KEY = 'geb_profile_bridge_v1';
  const VERIFIED_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg>';

  let profile = createDefaultProfile(null);
  let activeTab = 'editor';
  let activeSector = 'identity';
  let fieldSearch = '';
  let loadingOwn = false;
  let saving = false;
  let isDirty = false;
  let lastSavedAt = '';
  let autoSaveTimer = 0;
  let authBusy = false;
  let quickStartDismissed = false;
  let accessState = null;
  let reqSubmitting = false;
  let reqEditing = false;
  let dirLoading = false;
  let dirList = [];
  let dirLoadedOnce = false;
  let dirFromCache = false;
  let dirCacheTime = '';
  let dirAccessError = '';
  let dirSubTab = 'overview';
  let dirSort = 'serial';
  let dirFilter = { q: '', blood: '', area: '', tuition: '', bus: '', roleFilter: '', readyBloodOnly: false };
  let detailProfile = null;
  let detailTitlePrefix = '';
  let sigStrokes = [];
  let isRendering = false;
  let needsRerender = false;
  let renderMicrotaskQueued = false;
  const openPanels = new Set([
    'residence.commonBuses',
    'academics.tuitionSpecificSubjects',
    'academics.strongCourses',
    'academics.researchFields',
    'academics.softwareSkills',
    'biotech.practicalSkills',
    'biotech.sustClubs',
    'biotech.sylhetVisited',
    'sports.sportsRatings',
    'sports.culturalRatings',
    'sports.esports',
    'sports.hobbies'
  ]);

  const BATCH_SHARED_FIELDS = new Set([
    'identity.regNumber',
    'education.altUniversity',
    'education.altSubject',
    'academics.helpAreas',
    'biotech.emergencyVolunteer',
    'biotech.favBacteria',
    'biotech.favVirus',
    'biotech.favFungus',
    'biotech.favHangout',
    'sports.interestedInSports',
    'sports.cricketRole',
    'sports.cricketBattingPos',
    'sports.partTimeBowler',
    'sports.partTimeBowlingStyle',
    'sports.cricketBowlerType',
    'sports.cricketBowlingArm',
    'sports.footballPosition'
  ]);

  function isBatchSharedField(sec, key) {
    return BATCH_SHARED_FIELDS.has(`${sec}.${key}`);
  }

  const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function extractMonthDay(dobStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dobStr || '').trim());
    if (!m) return { monthDay: '', dobMonth: 0, dobDay: 0 };
    const mo = Number(m[2]);
    const dy = Number(m[3]);
    if (mo < 1 || mo > 12 || dy < 1 || dy > 31) return { monthDay: '', dobMonth: 0, dobDay: 0 };
    return { monthDay: `${dy} ${MONTH_NAMES[mo - 1]}`, dobMonth: mo, dobDay: dy };
  }

  function isBatchDomainEmail(email) {
    return /^[^@]+@(student\.)?sust\.edu$/i.test(String(email || '').trim());
  }

  function isSustVerified(p, u) {
    if (p?.identity?.verifiedSust) return true;
    return isBatchDomainEmail(u?.email);
  }

  function makeWaUrl(phoneRaw, message) {
    const digits = String(phoneRaw || '').replace(/\D/g, '');
    if (digits.length < 8) return '';
    const norm = digits.startsWith('0') ? '88' + digits : digits;
    const txt = message ? `?text=${encodeURIComponent(message)}` : '';
    return `https://wa.me/${norm}${txt}`;
  }

  function getBloodReadiness(p, isBn) {
    const bg = p.bloodGroup || p.identity?.bloodGroup;
    if (!bg) return null;
    const willing = p.identity?.willingToDonateBlood;
    if (willing && willing !== 'Yes') {
      return { ready: false, statusText: isBn ? 'সাময়িকভাবে অনুপলব্ধ' : willing, daysLeft: 999 };
    }
    const last = String(p.identity?.lastBloodDonation || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(last)) {
      const d = new Date(last + 'T00:00:00');
      if (!Number.isNaN(d.getTime())) {
        const diffDays = Math.floor((Date.now() - d.getTime()) / 86400000);
        if (diffDays >= 0 && diffDays < 90) {
          const left = 90 - diffDays;
          return {
            ready: false,
            daysLeft: left,
            statusText: isBn ? `কুলডাউন (${bnNum(left)} দিন বাকি)` : `Cooldown (${left}d left)`
          };
        }
      }
    }
    return {
      ready: true,
      daysLeft: 0,
      statusText: isBn ? 'রক্তদানে প্রস্তুত' : 'Ready to Donate'
    };
  }

  function scheduleRender() {
    if (renderMicrotaskQueued) return;
    renderMicrotaskQueued = true;
    const defer = typeof queueMicrotask === 'function' ? queueMicrotask : fn => Promise.resolve().then(fn);
    defer(() => {
      renderMicrotaskQueued = false;
      render();
    });
  }

  function getAuthUser() {
    return window.GEBAuth && typeof window.GEBAuth.getUser === 'function' ? window.GEBAuth.getUser() : null;
  }

  function isFieldPub(sec, key) {
    const fk = `${sec}.${key}`;
    if (profile.fieldVisibility && fk in profile.fieldVisibility) {
      return profile.fieldVisibility[fk] === 'public';
    }
    return profile.visibility[sec] === 'public';
  }

  function markDirtyAndAutoSync() {
    isDirty = true;
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    const u = getAuthUser();
    if (!u || (accessState && !accessState.allowed) || !window.GEBAuth || typeof window.GEBAuth.saveStudentProfile !== 'function') return;
    // Debounce >= 2.8s to respect Firestore write quotas
    autoSaveTimer = setTimeout(() => {
      autoSaveTimer = 0;
      if (isDirty && !saving && getAuthUser() && (!accessState || accessState.allowed)) {
        void saveProfileToCloud(true);
      }
    }, 2800);
    if (autoSaveTimer && typeof autoSaveTimer.unref === 'function') autoSaveTimer.unref();
  }

  function toggleFieldVis(sec, key) {
    if (!profile.fieldVisibility) profile.fieldVisibility = {};
    const fk = `${sec}.${key}`;
    const cur = isFieldPub(sec, key);
    profile.fieldVisibility[fk] = cur ? 'private' : 'public';
    const keys = SECTOR_FIELD_MAP[sec] || [key];
    const anyPub = keys.some(k => profile.fieldVisibility[`${sec}.${k}`] === 'public');
    profile.visibility[sec] = anyPub ? 'public' : 'private';
    saveDraftLocal();
    markDirtyAndAutoSync();
    render();
  }

  function setSectorVisAll(sec, mode) {
    profile.visibility[sec] = mode;
    if (!profile.fieldVisibility) profile.fieldVisibility = {};
    (SECTOR_FIELD_MAP[sec] || []).forEach(k => {
      if (sec === 'identity' && k === 'nidNumber' && mode === 'public') return;
      profile.fieldVisibility[`${sec}.${k}`] = mode;
    });
    saveDraftLocal();
    markDirtyAndAutoSync();
    render();
  }

  function applyPrivacyPreset(preset) {
    if (!profile.fieldVisibility) profile.fieldVisibility = {};
    const fv = profile.fieldVisibility;
    const setAllPrivate = () => {
      SECTORS.forEach(s => {
        profile.visibility[s.id] = 'private';
        (SECTOR_FIELD_MAP[s.id] || []).forEach(k => { fv[`${s.id}.${k}`] = 'private'; });
      });
    };

    if (preset === 'strict_private') {
      setAllPrivate();
      fv['identity.fullName'] = 'public';
      profile.visibility.identity = 'public';
    } else if (preset === 'campus_safe' || preset === 'emergency_hero') {
      setAllPrivate();
      const safePub = [
        'identity.fullName', 'identity.nickname', 'identity.photoURL', 'identity.bloodGroup',
        'identity.totalBloodDonations', 'identity.lastBloodDonation', 'identity.willingToDonateBlood',
        'identity.nearestHospital', 'identity.nearestHospitalCustom',
        'residence.presentDistrict', 'residence.sylhetArea', 'residence.sylhetAreaCustom',
        'residence.residenceType', 'residence.hallOrMessName', 'residence.homeDistrict',
        'residence.campusCommute', 'residence.commonBuses',
        'education.presentInstitution', 'education.department', 'education.session', 'education.yearSemester',
        'education.schoolVersion', 'education.collegeVersion', 'education.collegeName',
        'education.altUniversity', 'education.altUniversityCustom', 'education.altSubject', 'education.altSubjectCustom',
        'academics.tuitionStatus', 'academics.tuitionArea', 'academics.tuitionClass', 'academics.tuitionSubjects',
        'academics.tuitionPrefClass', 'academics.tuitionPrefArea', 'academics.tuitionSubScope', 'academics.tuitionSpecificSubjects',
        'academics.strongCourses', 'academics.helpAreas', 'academics.researchFields', 'academics.researchTopic', 'academics.softwareSkills',
        'biotech.batchRole', 'biotech.emergencyVolunteer', 'biotech.practicalSkills', 'biotech.sustClubs',
        'biotech.tshirtSize', 'biotech.interestedInJersey', 'biotech.jerseyName', 'biotech.jerseyNumber',
        'biotech.favBacteria', 'biotech.favVirus', 'biotech.favFungus', 'biotech.favHangout',
        'sports.interestedInSports', 'sports.cricketRole', 'sports.cricketBattingPos', 'sports.cricketBowlerType',
        'sports.cricketBowlingArm', 'sports.partTimeBowler', 'sports.partTimeBowlingStyle', 'sports.footballPosition',
        'sports.culturalRatings', 'sports.hobbies'
      ];
      safePub.forEach(fk => { fv[fk] = 'public'; });
      if (preset === 'emergency_hero') {
        ['contact.phone', 'contact.whatsapp', 'contact.emergencyContact', 'contact.emergencyRelation',
         'contact.emergencyRelationCustom', 'biotech.foodAllergies', 'biotech.foodAllergiesCustom',
         'biotech.medicalConditions', 'biotech.medicalConditionsCustom'].forEach(fk => { fv[fk] = 'public'; });
      }
      SECTORS.forEach(s => {
        const keys = SECTOR_FIELD_MAP[s.id] || [];
        profile.visibility[s.id] = keys.some(k => fv[`${s.id}.${k}`] === 'public') ? 'public' : 'private';
      });
    }
    saveDraftLocal();
    markDirtyAndAutoSync();
    const isBn = getLang() === 'bn';
    toast(isBn ? 'প্রাইভেসি প্রিসেট প্রয়োগ হয়েছে' : 'Privacy preset applied');
    render();
  }

  function syncProfileBridge() {
    const u = getAuthUser();
    if (!u) return;
    const bridge = {
      uid: u.uid,
      fullName: String(profile.identity?.fullName || u.displayName || '').trim(),
      regNumber: String(profile.identity?.regNumber || '').trim(),
      bloodGroup: String(profile.identity?.bloodGroup || '').trim(),
      homeDistrict: String(profile.residence?.homeDistrict || '').trim(),
      sylhetArea: resolveVal(profile.residence, 'sylhetArea', 'sylhetAreaCustom'),
      phone: String(profile.contact?.phone || profile.contact?.whatsapp || '').trim(),
      signatureSvgPath: String(profile.signature?.svgPath || '').trim()
    };
    try { localStorage.setItem(PROFILE_BRIDGE_KEY, JSON.stringify(bridge)); } catch (_) {}
    try { window.dispatchEvent(new window.CustomEvent('geb:profile-bridge', { detail: bridge })); } catch (_) {}
  }

  function clearProfileBridge() {
    try { localStorage.removeItem(PROFILE_BRIDGE_KEY); } catch (_) {}
    try { window.dispatchEvent(new window.CustomEvent('geb:profile-bridge', { detail: null })); } catch (_) {}
  }

  function saveDraftLocal() {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(profile)); } catch (_) {}
    syncProfileBridge();
  }

  function loadDraftLocal(user) {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) return mergeProfile(createDefaultProfile(user), JSON.parse(raw), user);
    } catch (_) {}
    return null;
  }

  function saveDirCache(list) {
    try {
      localStorage.setItem(DIR_CACHE_KEY, JSON.stringify({ ts: new Date().toISOString(), list }));
    } catch (_) {}
    try { window.dispatchEvent(new window.CustomEvent('geb:dir-cache-updated')); } catch (_) {}
  }

  function loadDirCache() {
    try {
      const raw = localStorage.getItem(DIR_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.list)) return parsed;
    } catch (_) {}
    return null;
  }

  function clearDirCache() {
    try { localStorage.removeItem(DIR_CACHE_KEY); } catch (_) {}
    try { window.dispatchEvent(new window.CustomEvent('geb:dir-cache-updated')); } catch (_) {}
  }

  function setVal(sector, key, value) {
    if (!profile[sector]) profile[sector] = {};
    profile[sector][key] = value;
    saveDraftLocal();
    markDirtyAndAutoSync();
  }

  function toggleArrayVal(sector, key, item, exclusiveItem) {
    let arr = Array.isArray(profile[sector][key]) ? profile[sector][key].slice() : [];
    if (exclusiveItem && item === exclusiveItem) {
      arr = arr.includes(exclusiveItem) ? [] : [exclusiveItem];
    } else {
      if (exclusiveItem) arr = arr.filter(x => x !== exclusiveItem);
      const idx = arr.indexOf(item);
      if (idx >= 0) arr.splice(idx, 1);
      else arr.push(item);
    }
    profile[sector][key] = arr;
    saveDraftLocal();
    markDirtyAndAutoSync();
    render();
  }

  function computeCompletionPct() {
    const checks = [
      profile.identity.fullName,
      profile.identity.dob,
      profile.identity.bloodGroup,
      profile.identity.regNumber,
      profile.contact.phone,
      profile.contact.emergencyContact,
      profile.residence.sylhetArea,
      profile.residence.homeDistrict,
      profile.education.collegeName,
      profile.academics.tuitionStatus,
      profile.biotech.tshirtSize,
      profile.signature.svgPath
    ];
    const filled = checks.filter(v => String(v || '').trim().length > 0).length;
    return Math.round((filled / checks.length) * 100);
  }

  function buildPublicPreviewDoc(user) {
    if (profile.hideFromDirectory) {
      return {
        uid: user?.uid || 'preview',
        displayName: profile.identity.fullName || user?.displayName || 'Student',
        nickname: '',
        photoURL: '',
        bloodGroup: '',
        batchRole: '',
        tuitionStatus: '',
        emergencyVolunteer: '',
        hiddenFromDirectory: true,
        publicSectors: [],
        identity: {},
        contact: {},
        residence: {},
        education: {},
        academics: {},
        biotech: {},
        sports: {},
        signature: undefined
      };
    }
    const filterSec = (sec, obj) => {
      const out = {};
      for (const [k, v] of Object.entries(obj || {})) {
        if (sec === 'identity' && k === 'nidNumber' && obj.provideNid !== 'Yes') continue;
        if (isFieldPub(sec, k) || isBatchSharedField(sec, k)) out[k] = v;
      }
      return out;
    };
    const pubId = filterSec('identity', profile.identity);
    pubId.verifiedSust = isSustVerified(profile, user);
    const bday = extractMonthDay(profile.identity?.dob);
    if (bday.monthDay) {
      pubId.dobMonthDay = bday.monthDay;
      pubId.dobMonth = bday.dobMonth;
      pubId.dobDay = bday.dobDay;
    }
    const pubCo = filterSec('contact', profile.contact);
    const pubRe = filterSec('residence', profile.residence);
    const pubEd = filterSec('education', profile.education);
    const pubAc = filterSec('academics', profile.academics);
    const pubBi = filterSec('biotech', profile.biotech);
    const pubSp = filterSec('sports', profile.sports);
    const sigPub = isFieldPub('signature', 'svgPath') && Boolean(profile.signature?.svgPath);

    const publicSectors = [];
    if (Object.keys(pubId).length) publicSectors.push('identity');
    if (Object.keys(pubCo).length) publicSectors.push('contact');
    if (Object.keys(pubRe).length) publicSectors.push('residence');
    if (Object.keys(pubEd).length) publicSectors.push('education');
    if (Object.keys(pubAc).length) publicSectors.push('academics');
    if (Object.keys(pubBi).length) publicSectors.push('biotech');
    if (Object.keys(pubSp).length) publicSectors.push('sports');
    if (sigPub) publicSectors.push('signature');

    return {
      uid: user?.uid || 'preview',
      displayName: profile.identity.fullName || user?.displayName || 'Student',
      nickname: isFieldPub('identity', 'nickname') ? (profile.identity.nickname || '') : '',
      photoURL: isFieldPub('identity', 'photoURL') ? safeImgUrl(profile.identity.photoURL || user?.photoURL) : '',
      bloodGroup: isFieldPub('identity', 'bloodGroup') ? (profile.identity.bloodGroup || '') : '',
      batchRole: isFieldPub('biotech', 'batchRole') ? (profile.biotech.batchRole || '') : '',
      tuitionStatus: isFieldPub('academics', 'tuitionStatus') ? (profile.academics.tuitionStatus || '') : '',
      emergencyVolunteer: profile.biotech.emergencyVolunteer || '',
      publicSectors,
      identity: pubId,
      contact: pubCo,
      residence: pubRe,
      education: pubEd,
      academics: pubAc,
      biotech: pubBi,
      sports: pubSp,
      signature: sigPub ? profile.signature : undefined
    };
  }

  async function resolveBatchAccess(u) {
    if (!u) return { checked: true, allowed: false, reason: 'signed_out', email: '', requestStatus: 'none', request: null };
    const email = String(u.email || '').trim().toLowerCase();
    if (window.GEBAuth && typeof window.GEBAuth.checkBatchAccess === 'function') {
      const res = await window.GEBAuth.checkBatchAccess();
      let req = res.request || null;
      let reqStatus = res.requestStatus || (req ? req.status : 'none');
      if (!res.allowed && !req && typeof window.GEBAuth.getOwnAccessRequest === 'function') {
        try {
          req = await window.GEBAuth.getOwnAccessRequest();
          if (req) reqStatus = req.status || 'pending';
        } catch (_) {}
      }
      return {
        checked: true,
        allowed: Boolean(res.allowed),
        reason: res.reason || (res.allowed ? 'allowlisted' : 'denied'),
        email: res.email || email,
        requestStatus: reqStatus || 'none',
        request: req,
      };
    }
    if (isBatchDomainEmail(email)) {
      return { checked: true, allowed: true, reason: 'sust', email, requestStatus: 'none', request: null };
    }
    return { checked: true, allowed: false, reason: 'denied', email, requestStatus: 'none', request: null };
  }

  async function hydrateFromCloud() {
    const u = getAuthUser();
    if (!u || !window.GEBAuth) return;
    loadingOwn = true;
    render();
    try {
      const access = await resolveBatchAccess(u);
      accessState = access;
      if (!access.allowed) {
        clearProfileBridge();
        return;
      }
      if (typeof window.GEBAuth.loadOwnProfile !== 'function') return;
      const remote = await window.GEBAuth.loadOwnProfile();
      const draft = loadDraftLocal(u);
      if (remote) {
        profile = mergeProfile(createDefaultProfile(u), remote, u);
        isDirty = false;
        lastSavedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      } else if (draft) {
        profile = draft;
      } else {
        profile = createDefaultProfile(u);
      }
      saveDraftLocal();
    } catch (err) {
      if (!accessState || accessState.allowed) {
        const draft = loadDraftLocal(u);
        profile = draft || createDefaultProfile(u);
        saveDraftLocal();
      }
      console.error('Profile load failed:', err);
    } finally {
      loadingOwn = false;
      if (accessState && accessState.allowed) {
        syncProfileBridge();
      }
      render();
    }
  }

  async function refreshDirectory(force) {
    const u = getAuthUser();
    if (!u || !window.GEBAuth || typeof window.GEBAuth.listBatchProfiles !== 'function') return;
    if (dirLoadedOnce && !force) return;
    dirLoading = true;
    dirAccessError = '';
    const cached = loadDirCache();
    if (!dirList.length && cached && cached.list.length) {
      dirList = cached.list;
      dirFromCache = true;
      dirCacheTime = cached.ts || '';
    }
    render();
    try {
      if (typeof window.GEBAuth.checkBatchAccess === 'function') {
        const access = await window.GEBAuth.checkBatchAccess();
        if (!access.allowed) {
          dirAccessError = access.reason === 'unverified' ? 'unverified' : 'batch_gate';
          dirList = [];
          dirFromCache = false;
          dirLoadedOnce = true;
          clearDirCache();
          return;
        }
      }
      const fresh = await window.GEBAuth.listBatchProfiles();
      dirList = fresh;
      dirLoadedOnce = true;
      dirFromCache = false;
      dirAccessError = '';
      dirCacheTime = new Date().toISOString();
      saveDirCache(fresh);
    } catch (err) {
      const msg = String(err && err.message ? err.message : err);
      if (/permission|insufficient|denied|auth/i.test(msg)) {
        dirAccessError = 'batch_gate';
        dirList = [];
        dirFromCache = false;
        dirLoadedOnce = true;
        clearDirCache();
      } else if (dirList.length) {
        dirFromCache = true;
      } else {
        dirAccessError = 'error';
        toast(getLang() === 'bn' ? 'ডিরেক্টরি লোড করতে সমস্যা হয়েছে' : 'Could not load batch directory');
      }
      console.error(err);
    } finally {
      dirLoading = false;
      render();
    }
  }

  async function saveProfileToCloud(silent) {
    const u = getAuthUser();
    const l = getLang();
    if (!u || !window.GEBAuth || typeof window.GEBAuth.saveStudentProfile !== 'function') {
      if (!silent) toast(l === 'bn' ? 'প্রোফাইল সেভ করতে Google সাইন-ইন করুন' : 'Please sign in with Google to save');
      return;
    }
    if (accessState && !accessState.allowed) {
      if (!silent) toast(l === 'bn' ? 'প্রোফাইল তৈরি করতে অ্যাডমিন অনুমোদন প্রয়োজন' : 'Admin approval is required before creating a profile');
      return;
    }
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = 0;
    }
    saving = true;
    if (!silent) render();
    try {
      const res = await window.GEBAuth.saveStudentProfile(profile);
      saveDraftLocal();
      isDirty = false;
      lastSavedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      dirLoadedOnce = false;
      if (res && res.hiddenFromDirectory) {
        dirList = dirList.filter(p => p.uid !== u.uid);
      }
      if (!silent) {
        if (res && res.hiddenFromDirectory) {
          toast(l === 'bn'
            ? 'প্রোফাইল প্রাইভেট ভল্টে সেভ হয়েছে (ব্যাচ ডিরেক্টরি থেকে লুকানো)'
            : 'Profile saved privately (hidden from Batch Directory)');
        } else {
          toast(l === 'bn'
            ? `প্রোফাইল সেভ হয়েছে (${bnNum(res.publicSectorsCount)}টি সেক্টরে পাবলিক তথ্য)`
            : `Profile saved (${res.publicSectorsCount} public sectors shared)`);
        }
      }
    } catch (err) {
      console.error(err);
      if (!silent) toast(formatFbErr(err, 'প্রোফাইল সেভ করতে সমস্যা হয়েছে', 'Failed to save profile'));
    } finally {
      saving = false;
      render();
    }
  }

  // ---------- Per-Field Visibility Badge + Field Cards ----------
  function fVisBtn(sec, key) {
    const isBn = getLang() === 'bn';
    if (isBatchSharedField(sec, key)) {
      return `<span class="prf-fvis is-locked-pub" title="${esc(isBn ? 'সাইন-ইন করা ব্যাচ ডিরেক্টরিতে সবার জন্য উন্মুক্ত' : 'Always shared in signed-in Batch Directory')}">
        ${EYE_SVG}
        <span>${isBn ? 'Batch Public' : 'Batch Public'}</span>
      </span>`;
    }
    const pub = isFieldPub(sec, key);
    return `<button type="button" class="prf-fvis${pub ? ' is-pub' : ''}" data-fvis-sec="${esc(sec)}" data-fvis-key="${esc(key)}" title="${esc(pub ? 'Visible to signed-in batchmates' : 'Private — Only you')}">
      ${pub ? EYE_SVG : LOCK_SVG}
      <span>${pub ? 'Public' : 'Private'}</span>
    </button>`;
  }

  function optSelect(sector, key, label, options, opts = {}) {
    const val = String((profile[sector] && profile[sector][key]) ?? '');
    const customKey = opts.customKey;
    const customVal = customKey ? String((profile[sector] && profile[sector][customKey]) || '') : '';
    const hasMatch = options.some(o => (typeof o === 'string' ? o : o.v) === val);
    const list = val && !hasMatch && !customKey ? [val, ...options] : options;
    const showCustom = customKey && (val === 'Custom' || (val && !hasMatch));

    return `<div class="prf-fcard${opts.wide ? ' wide' : ''}">
      <div class="prf-fhead">
        <label class="prf-flbl">${esc(label)}${opts.note ? `<small>${esc(opts.note)}</small>` : ''}</label>
        ${fVisBtn(sector, key)}
      </div>
      <select class="fld" data-sec="${esc(sector)}" data-key="${esc(key)}">
        <option value="">${esc(opts.placeholder || 'Select…')}</option>
        ${list.map(o => {
          const v = typeof o === 'string' ? o : o.v;
          const t = typeof o === 'string' ? o : o.t;
          return `<option value="${esc(v)}"${val === v ? ' selected' : ''}>${esc(t)}</option>`;
        }).join('')}
      </select>
      ${showCustom ? `<input type="text" class="fld" placeholder="${esc(opts.customPlaceholder || 'Write your own…')}" value="${esc(customVal)}" data-sec="${esc(sector)}" data-key="${esc(customKey)}">` : ''}
    </div>`;
  }

  function txtInput(sector, key, label, opts = {}) {
    const val = String((profile[sector] && profile[sector][key]) ?? '');
    const type = opts.type || 'text';
    return `<div class="prf-fcard${opts.wide ? ' wide' : ''}">
      <div class="prf-fhead">
        <label class="prf-flbl">${esc(label)}${opts.note ? `<small>${esc(opts.note)}</small>` : ''}</label>
        <div class="frow" style="gap:6px">
          ${opts.headerAction || ''}
          ${fVisBtn(sector, key)}
        </div>
      </div>
      ${opts.multiline
        ? `<textarea class="fld" rows="2" placeholder="${esc(opts.placeholder || '')}" data-sec="${esc(sector)}" data-key="${esc(key)}">${esc(val)}</textarea>`
        : `<input type="${esc(type)}" class="fld" placeholder="${esc(opts.placeholder || '')}" value="${esc(val)}" data-sec="${esc(sector)}" data-key="${esc(key)}"${opts.readonly ? ' readonly' : ''}${type === 'number' ? ' min="0"' : ''}>`}
    </div>`;
  }

  function togglePanel(sector, key, label, items, opts = {}) {
    const selected = Array.isArray(profile[sector][key]) ? profile[sector][key] : [];
    const customItems = opts.allowCustom ? selected.filter(x => !items.includes(x)) : [];
    const allItems = items.concat(customItems);
    const isBn = getLang() === 'bn';
    const pKey = `${sector}.${key}`;
    const isOpen = openPanels.has(pKey);

    return `<details class="prf-tbox" data-panel-key="${esc(pKey)}"${isOpen ? ' open' : ''}>
      <summary class="prf-tbox-sum">
        <div class="prf-tbox-title">
          <b>${esc(label)}</b>
          <small>${isBn ? `${bnNum(selected.length)}টি নির্বাচিত` : `${selected.length} selected`}</small>
        </div>
        <div class="prf-tbox-right">
          ${fVisBtn(sector, key)}
          <span class="prf-chev" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="prf-tbox-body">
        <div class="prf-sw-grid">
          ${allItems.map(it => {
            const active = selected.includes(it);
            return `<button type="button" class="prf-sw-item" role="switch" aria-checked="${active}" data-toggle-sec="${esc(sector)}" data-toggle-key="${esc(key)}" data-toggle-val="${esc(it)}" data-toggle-excl="${esc(opts.exclusiveItem || '')}">
              <span class="prf-sw-lbl">${esc(it)}</span>
              <span class="prf-sw-track" aria-hidden="true"></span>
            </button>`;
          }).join('')}
        </div>
        ${opts.allowCustom ? `<div class="frow">
          <input type="text" class="fld" style="flex:1;min-width:190px" placeholder="${esc(opts.customPlaceholder || 'Add custom & press Add…')}" data-custom-in="${esc(sector)}:${esc(key)}">
          <button type="button" class="btn ghost sm" data-custom-add="${esc(sector)}:${esc(key)}">+ ${isBn ? 'যোগ করুন' : 'Add'}</button>
        </div>` : ''}
      </div>
    </details>`;
  }

  function ratingMatrix(sector, mapKey, label, items, tiers) {
    const map = (profile[sector] && profile[sector][mapKey]) || {};
    const pKey = `${sector}.${mapKey}`;
    const isOpen = openPanels.has(pKey);
    return `<details class="prf-tbox" data-panel-key="${esc(pKey)}"${isOpen ? ' open' : ''}>
      <summary class="prf-tbox-sum">
        <div class="prf-tbox-title">
          <b>${esc(label)}</b>
          <small>Growth-oriented levels</small>
        </div>
        <div class="prf-tbox-right">
          ${fVisBtn(sector, mapKey)}
          <span class="prf-chev" aria-hidden="true">▾</span>
        </div>
      </summary>
      <div class="prf-tbox-body">
        <div class="prf-matrix">
          ${items.map(name => {
            const cur = map[name] || tiers[0];
            return `<div class="prf-mrow">
              <span class="prf-mrow-name">${esc(name)}</span>
              <div class="prf-tiers">
                ${tiers.map(t => `<button type="button" class="prf-tier-btn" aria-pressed="${cur === t}" data-tier-sec="${esc(sector)}" data-tier-map="${esc(mapKey)}" data-tier-item="${esc(name)}" data-tier-val="${esc(t)}">${esc(t)}</button>`).join('')}
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </details>`;
  }

  function renderExtBox(panelKey, title, countLabel, bodyHtml) {
    const isOpen = openPanels.has(panelKey);
    return `<details class="prf-ext-box" data-panel-key="${esc(panelKey)}"${isOpen ? ' open' : ''}>
      <summary class="prf-ext-sum">
        <span>${esc(title)}</span>
        <span class="frow" style="gap:8px"><small>${esc(countLabel)}</small><span class="prf-chev" aria-hidden="true">▾</span></span>
      </summary>
      <div class="prf-ext-body">${bodyHtml}</div>
    </details>`;
  }

  function renderSectorBody(secId, l) {
    const isBn = l === 'bn';

    if (secId === 'identity') {
      const dobInfo = calcAgeAndZodiac(profile.identity.dob);
      const wantsNid = profile.identity.provideNid === 'Yes';
      const totalDon = Number(profile.identity.totalBloodDonations) || 0;
      const willingBlood = profile.identity.willingToDonateBlood === 'Yes';
      const glasses = profile.identity.wearsGlasses === 'Yes';

      const extIdHtml = `
        ${txtInput('identity', 'photoURL', isBn ? 'প্রোফাইল ছবির লিংক (Google অটো)' : 'Profile Photo URL (Google Auto)', { placeholder: 'https://...' })}
        ${optSelect('identity', 'religion', isBn ? 'ধর্ম' : 'Religion', ['Islam', 'Hinduism', 'Buddhism', 'Christianity', 'Other'])}
        ${optSelect('identity', 'provideNid', isBn ? 'NID নম্বর যুক্ত করতে চান?' : 'Do you want to provide NID Number?', [
          { v: 'No', t: isBn ? 'না' : 'No, Skip NID' },
          { v: 'Yes', t: isBn ? 'হ্যাঁ, যোগ করবো' : 'Yes, Add NID' }
        ])}
        ${wantsNid ? txtInput('identity', 'nidNumber', isBn ? 'জাতীয় পরিচয়পত্র (NID) নম্বর' : 'NID Number', { placeholder: '10 or 17 digit NID' }) : ''}
        ${txtInput('identity', 'height', isBn ? 'উচ্চতা' : 'Height', { placeholder: "e.g. 5'8\" or 173 cm" })}
        ${txtInput('identity', 'weight', isBn ? 'ওজন (কেজি)' : 'Weight (kg)', { placeholder: 'e.g. 64 kg' })}
        ${optSelect('identity', 'wearsGlasses', isBn ? 'চশমা পরেন?' : 'Wear Spectacles / Glasses?', ['No', 'Yes'])}
        ${glasses ? txtInput('identity', 'leftEyePower', isBn ? 'বাম চোখের পাওয়ার' : 'Left Eye Power', { placeholder: 'e.g. -1.25' }) : ''}
        ${glasses ? txtInput('identity', 'rightEyePower', isBn ? 'ডান চোখের পাওয়ার' : 'Right Eye Power', { placeholder: 'e.g. -1.50' }) : ''}
        ${optSelect('identity', 'passportStatus', isBn ? 'পাসপোর্ট অবস্থা' : 'Passport Status', ['Have Passport', 'In Process', 'Will Apply Soon'])}
        ${optSelect('identity', 'drivingLicense', isBn ? 'ড্রাইভিং লাইসেন্স' : 'Driving License', ['Car + Bike', 'Bike Only', 'Car Only', 'Learner Permit', 'Planning Soon'])}
        ${togglePanel('identity', 'vaccines', isBn ? 'টিকা গ্রহণ তালিকা (একাধিক যুক্ত করুন)' : 'Vaccination Status (Toggle & Add Multiple)', VACCINES, { allowCustom: true, customPlaceholder: 'Add another vaccine name…', defaultOpen: false })}
      `;

      return `<div class="prf-grid">
        ${txtInput('identity', 'fullName', isBn ? 'পূর্ণ নাম (Google অটো)' : 'Full Name (Google Auto)', { placeholder: 'Your full name' })}
        ${txtInput('identity', 'nickname', isBn ? 'ডাকনাম' : 'Nickname', { placeholder: 'What batchmates call you' })}
        ${txtInput('identity', 'regNumber', isBn ? 'SUST রেজিস্ট্রেশন নম্বর' : 'SUST Registration Number', { placeholder: 'e.g. 2025512110XX' })}
        ${optSelect('identity', 'gender', isBn ? 'লিঙ্গ' : 'Gender', ['Male', 'Female', 'Prefer not to say'])}
        ${txtInput('identity', 'dob', isBn ? 'জন্মতারিখ' : 'Date of Birth', { type: 'date', note: isBn ? 'সাল প্রাইভেট রাখা যায় · দিন ও মাস ব্যাচ ডিরেক্টরিতে দেখায়' : 'Year respects toggle · Day & Month shared in Batch Birthdays' })}
        <div class="prf-fcard">
          <div class="prf-fhead">
            <span class="prf-flbl">${isBn ? 'অটো হিসাব: বয়স ও রাশি' : 'Live Age & Zodiac Sign'}</span>
            ${fVisBtn('identity', 'dob')}
          </div>
          <div class="prf-auto-box">
            <span>${isBn ? 'বয়স:' : 'Age:'} <b id="prfAgeOut">${esc(isBn ? dobInfo.ageBn : dobInfo.ageEn)}</b></span>
            <span>${isBn ? 'রাশি:' : 'Zodiac:'} <b id="prfZodiacOut">${esc(isBn ? dobInfo.zodiacBn : dobInfo.zodiacEn)}</b></span>
          </div>
        </div>

        <div class="prf-subh"><span>${isBn ? 'রক্তদান ও জরুরি স্বাস্থ্য তথ্য' : 'Blood Bank & Donation Readiness'}</span></div>
        ${optSelect('identity', 'bloodGroup', isBn ? 'রক্তের গ্রুপ' : 'Blood Group', ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'])}
        ${txtInput('identity', 'totalBloodDonations', isBn ? 'মোট কতবার রক্ত দিয়েছেন?' : 'Total Blood Donations', { type: 'number', placeholder: '0' })}
        <div class="prf-slot" id="prfLastDonSlot">${totalDon > 0 ? txtInput('identity', 'lastBloodDonation', isBn ? 'সর্বশেষ রক্তদানের তারিখ' : 'Last Blood Donation Date', { type: 'date', note: isBn ? '৯০ দিনের মেডিকেল কুলডাউন অটো হিসাব হয়' : 'Auto-calculates 90-day medical cooldown' }) : ''}</div>
        ${optSelect('identity', 'willingToDonateBlood', isBn ? 'রক্ত দিতে আগ্রহী আছেন?' : 'Interested in Donating Blood?', [
          { v: 'Yes', t: isBn ? 'হ্যাঁ, রক্ত দিতে আগ্রহী' : 'Yes, Willing to Donate' },
          { v: 'Not Right Now', t: isBn ? 'এখন নয়' : 'Not Right Now' },
          { v: 'Medical Reason', t: isBn ? 'শারীরিক কারণে নয়' : 'Unable Due to Medical Reason' }
        ])}
        ${willingBlood ? optSelect('identity', 'nearestHospital', isBn ? 'রক্তদানের নিকটস্থ হাসপাতাল' : 'Nearest Hospital for Blood Donation', [
          'Sylhet MAG Osmani Medical College Hospital', 'Mount Adora Hospital (Akhalia / Nayasarak)',
          'North East Medical College Hospital', 'Parkview Medical College Hospital',
          'Jalalabad Ragib-Rabeya Medical College', 'Sylhet Women’s Medical College', 'Ibn Sina Hospital Sylhet',
          'National Heart Foundation Sylhet', 'Custom'
        ], { customKey: 'nearestHospitalCustom', customPlaceholder: 'Enter hospital name…', wide: true }) : ''}

        ${renderExtBox('ext.identity', isBn ? 'ঐচ্ছিক ব্যক্তিগত ও স্বাস্থ্য তথ্য (NID, উচ্চতা, চশমা, টিকা)' : 'Optional Identity & Health Archive (NID, Height, Glasses, Vaccines)', isBn ? 'ঐচ্ছিক' : 'Optional', extIdHtml)}
      </div>`;
    }

    if (secId === 'contact') {
      const extContactHtml = `
        ${txtInput('contact', 'guardianContact', isBn ? 'অভিভাবকের নম্বর' : 'Guardian Contact Number', { placeholder: '01XXXXXXXXX' })}
        ${optSelect('contact', 'guardianRelation', isBn ? 'অভিভাবকের সাথে সম্পর্ক' : 'Relation with Guardian', ['Father', 'Mother', 'Elder Brother', 'Elder Sister', 'Uncle', 'Custom'])}
        ${txtInput('contact', 'fatherName', isBn ? 'বাবার নাম' : "Father's Name", { placeholder: "Father's full name" })}
        ${optSelect('contact', 'fatherProfession', isBn ? 'বাবার পেশা' : "Father's Profession", [
          'Service Holder', 'Business', 'Teacher / Professor', 'Government Officer', 'Doctor',
          'Engineer', 'Banker', 'Farmer / Agriculture', 'Expatriate / Abroad', 'Retired', 'Custom'
        ], { customKey: 'fatherProfessionCustom' })}
        ${txtInput('contact', 'motherName', isBn ? 'মায়ের নাম' : "Mother's Name", { placeholder: "Mother's full name" })}
        ${optSelect('contact', 'motherProfession', isBn ? 'মায়ের পেশা' : "Mother's Profession", [
          'Homemaker', 'Teacher / Professor', 'Service Holder', 'Government Officer', 'Doctor',
          'Business', 'Banker', 'Retired', 'Custom'
        ], { customKey: 'motherProfessionCustom' })}
        ${txtInput('contact', 'siblingsCount', isBn ? 'ভাইবোনের সংখ্যা' : 'Number of Siblings', { placeholder: 'e.g. 1 Brother, 1 Sister' })}
        ${optSelect('contact', 'birthOrder', isBn ? 'ভাইবোনের মধ্যে অবস্থান' : 'Birth Order', ['Only Child', '1st (Eldest)', '2nd', '3rd', '4th', '5th+', 'Youngest'])}
        ${optSelect('contact', 'relativesInSylhet', isBn ? 'সিলেটে আত্মীয় থাকেন?' : 'Relatives in Sylhet?', ['No', 'Yes'])}
        ${profile.contact.relativesInSylhet === 'Yes' ? txtInput('contact', 'relativesInSylhetDetails', isBn ? 'সিলেটে আত্মীয়ের এলাকা ও সম্পর্ক' : 'Relative Area & Relation in Sylhet', { placeholder: 'e.g. Uncle at Ambarkhana' }) : ''}
      `;

      return `<div class="prf-grid">
        ${txtInput('contact', 'phone', isBn ? 'মোবাইল নম্বর' : 'Contact Number', { placeholder: '01XXXXXXXXX' })}
        ${txtInput('contact', 'whatsapp', isBn ? 'হোয়াটসঅ্যাপ নম্বর' : 'WhatsApp Number', {
          placeholder: '01XXXXXXXXX',
          headerAction: `<button type="button" class="pop-mark" id="prfCopyWaBtn">${isBn ? 'ফোন কপি' : 'Same as Phone'}</button>`
        })}
        ${txtInput('contact', 'emergencyContact', isBn ? 'জরুরি যোগাযোগ নম্বর' : 'Emergency Contact Number', { placeholder: 'Friend, Roommate or Family' })}
        ${optSelect('contact', 'emergencyRelation', isBn ? 'জরুরি নম্বরের সাথে সম্পর্ক' : 'Relation with Emergency Contact', [
          'Roommate', 'Hall Friend', 'Mess Friend', 'Neighbor', 'Father', 'Mother', 'Brother', 'Sister', 'Custom'
        ], { customKey: 'emergencyRelationCustom', customPlaceholder: 'Specify relationship…' })}
        ${renderExtBox('ext.contact', isBn ? 'অভিভাবক, বাবা-মা ও পরিবারের তথ্য' : 'Guardian, Parents & Family Archive', isBn ? 'ঐচ্ছিক' : 'Optional', extContactHtml)}
      </div>`;
    }

    if (secId === 'residence') {
      const route = profile.residence.travelRoute || '';
      const needsDistrict = route.includes('Dhaka') || route.includes('Select District');
      const extResHtml = `
        ${txtInput('residence', 'presentDistrict', isBn ? 'বর্তমান জেলা (অটো)' : 'Present District (Auto)', { readonly: true })}
        ${optSelect('residence', 'previousDistrict', isBn ? 'আগে অন্য জেলায় ছিলেন?' : 'Previous District (If lived elsewhere)', ['Same as Home District', ...DISTRICTS_64])}
        ${optSelect('residence', 'travelRoute', isBn ? 'বাড়ি যাওয়ার রুট (সিলেট/ঢাকা হয়ে)' : 'Home District Travel Route', [
          'Sylhet → Direct Bus to Home District',
          'Sylhet → Dhaka → Select District',
          'Dhaka → Other District → Sylhet',
          'Sylhet → Train Route',
          'Local within Sylhet Division',
          'Custom'
        ], { customKey: 'travelRouteCustom', customPlaceholder: 'Describe your travel route…', wide: true })}
        ${needsDistrict ? optSelect('residence', 'viaDhakaDistrict', isBn ? 'ঢাকা হয়ে কোন জেলায় যান/আসেন? (৬৪ জেলা)' : 'Onward Destination District via Dhaka (64 Districts)', DISTRICTS_64, { wide: true }) : ''}
      `;
      return `<div class="prf-grid">
        ${optSelect('residence', 'sylhetArea', isBn ? 'সিলেটে বর্তমান এলাকা' : 'Sylhet Local Area', SYLHET_AREAS, { customKey: 'sylhetAreaCustom', customPlaceholder: 'Enter local area in Sylhet…' })}
        ${optSelect('residence', 'residenceType', isBn ? 'আবাসনের ধরন' : 'Residence Type', ['Hall', 'Mess', 'Own House', "Relative's House", 'Apartment / Flat'])}
        ${txtInput('residence', 'hallOrMessName', isBn ? 'হল / মেস / বাসার নাম' : 'Hall / Mess / House Name', { placeholder: 'e.g. Shah Paran Hall / Modina Mess' })}
        ${optSelect('residence', 'homeDistrict', isBn ? 'নিজ জেলা (৬৪ জেলা)' : 'Home District (64 Districts)', DISTRICTS_64)}
        ${optSelect('residence', 'campusCommute', isBn ? 'ক্যাম্পাসে যাতায়াতের মাধ্যম' : 'Campus Commute Method', ['SUST Bus', 'Walking', 'CNG', 'Rickshaw', 'Bicycle', 'Motorbike', 'Local Bus'], { wide: true })}
        ${togglePanel('residence', 'commonBuses', isBn ? 'সাধারণত যেসব বাসে বাড়ি যান (টগল)' : 'Common Inter-District Bus Services Used', BUS_SERVICES, { allowCustom: true, customPlaceholder: 'Add another bus service…' })}
        ${renderExtBox('ext.residence', isBn ? 'ঢাকা হয়ে যাতায়াত ও পূর্ববর্তী জেলার তথ্য' : 'Detailed Travel Route & Previous District', isBn ? 'ঐচ্ছিক' : 'Optional', extResHtml)}
      </div>`;
    }

    if (secId === 'education') {
      const extEduHtml = `
        ${txtInput('education', 'presentInstitution', isBn ? 'বর্তমান প্রতিষ্ঠান (অটো)' : 'Present Institution (Auto)', { readonly: true, wide: true })}
        ${txtInput('education', 'department', isBn ? 'বিভাগ (অটো)' : 'Department (Auto)', { readonly: true })}
        ${txtInput('education', 'session', isBn ? 'সেশন (অটো)' : 'Session (Auto)', { readonly: true })}
        ${txtInput('education', 'yearSemester', isBn ? 'বর্ষ ও সেমিস্টার (অটো)' : 'Year & Semester (Auto)', { readonly: true })}
        ${txtInput('education', 'primarySchool', isBn ? 'প্রাথমিক বিদ্যালয়ের নাম' : 'Primary School Name', { placeholder: 'Primary school name' })}
        ${txtInput('education', 'pscResult', isBn ? 'PSC ফলাফল' : 'PSC Result', { placeholder: 'GPA 5.00' })}
        ${txtInput('education', 'jscResult', isBn ? 'JSC ফলাফল' : 'JSC Result', { placeholder: 'GPA 5.00' })}
        ${txtInput('education', 'sscGroup', isBn ? 'SSC বিভাগ (অটো)' : 'SSC Group (Auto)', { readonly: true })}
        ${txtInput('education', 'sscResult', isBn ? 'SSC ফলাফল' : 'SSC Result', { placeholder: 'GPA 5.00' })}
        ${txtInput('education', 'hscGroup', isBn ? 'HSC বিভাগ (অটো)' : 'HSC Group (Auto)', { readonly: true })}
        ${txtInput('education', 'hscResult', isBn ? 'HSC ফলাফল' : 'HSC Result', { placeholder: 'GPA 5.00' })}
      `;
      return `<div class="prf-grid">
        ${txtInput('education', 'highSchool', isBn ? 'উচ্চ বিদ্যালয়ের নাম' : 'High School Name', { placeholder: 'High school name' })}
        ${optSelect('education', 'schoolVersion', isBn ? 'স্কুলের ভার্সন' : 'High School Version', ['Bangla Version', 'English Version', 'English Medium', 'Madrasah'])}
        ${txtInput('education', 'collegeName', isBn ? 'কলেজের নাম' : 'College Name', { placeholder: 'College name' })}
        ${optSelect('education', 'collegeVersion', isBn ? 'কলেজের ভার্সন' : 'College Version', ['Bangla Version', 'English Version', 'English Medium'])}
        <div class="prf-subh"><span>${isBn ? 'GEB-তে না পড়লে কোন বিশ্ববিদ্যালয় ও বিষয়ে পড়তেন?' : 'If Not GEB — Alternate BD University & Subject'}</span></div>
        ${optSelect('education', 'altUniversity', isBn ? 'পছন্দের বিশ্ববিদ্যালয় (সরকারি + বেসরকারি)' : 'Preferred University (Public + Private)', BD_UNIVERSITIES, { customKey: 'altUniversityCustom', customPlaceholder: 'Type university name…' })}
        ${optSelect('education', 'altSubject', isBn ? 'পছন্দের বিষয়' : 'Preferred Subject', BD_SUBJECTS, { customKey: 'altSubjectCustom', customPlaceholder: 'Type subject name…' })}
        ${renderExtBox('ext.education', isBn ? 'SUST অটো তথ্য ও পূর্ববর্তী ফলাফল আর্কাইভ (PSC/JSC/SSC/HSC)' : 'SUST Defaults & Past Exam Archive (PSC/JSC/SSC/HSC)', isBn ? 'ঐচ্ছিক' : 'Archive', extEduHtml)}
      </div>`;
    }

    if (secId === 'academics') {
      const courses11_12 = getFirstYearCourseList();
      const tStatus = profile.academics.tuitionStatus || '';
      const isTeaching = tStatus === 'Currently Teaching' || tStatus === 'Has Available Tuition (Contact Me!)';
      const isInterestedTuition = tStatus === 'Interested in Tuition';
      const isSpecificSubs = profile.academics.tuitionSubScope === 'Specific Subjects';

      const extAcadHtml = `
        ${optSelect('academics', 'thesisSupervisor', isBn ? 'পছন্দের থিসিস সুপারভাইজার' : 'Preferred Thesis Supervisor', GEB_FACULTY, { customKey: 'thesisSupervisorCustom', customPlaceholder: 'Write supervisor name…' })}
        ${optSelect('academics', 'hasLaptop', isBn ? 'নিজস্ব ল্যাপটপ আছে?' : 'Own a Laptop?', ['Yes', 'Planning to Get Soon'])}
        ${optSelect('academics', 'targetCountry', isBn ? 'উচ্চশিক্ষা লক্ষ্য দেশ' : 'Target Country', [
          'USA', 'Germany', 'UK', 'Canada', 'Japan', 'Australia', 'South Korea', 'Netherlands', 'Switzerland', 'Sweden', 'Bangladesh', 'Custom'
        ], { customKey: 'targetCountryCustom' })}
        ${txtInput('academics', 'achievementDetails', isBn ? 'অর্জনের বিস্তারিত (টপিক/ইভেন্ট/সাল)' : 'Achievement Topic / Event Details', { placeholder: 'e.g. Divisional Biology Olympiad 2024' })}
        ${togglePanel('academics', 'achievements', isBn ? 'অর্জনসমূহ' : 'Achievements', [
          'Science Olympiad', 'Biology / Math Olympiad', 'Research Paper Published', 'Science Fair Winner',
          'Debate / Public Speaking', 'Sports Championship', 'Cultural Award', 'National Scholarship'
        ], { allowCustom: true, defaultOpen: false })}
        ${togglePanel('academics', 'competitiveExams', isBn ? 'প্রতিযোগিতামূলক পরীক্ষার আগ্রহ' : 'Competitive Exams Interest', ['IELTS', 'GRE', 'TOEFL', 'BCS', 'Bank / Govt Job', 'GATE / Fellowship'], { allowCustom: true, defaultOpen: false })}
        ${togglePanel('academics', 'languagesKnown', isBn ? 'জানা ভাষাসমূহ' : 'Languages Known', ['Bangla', 'English', 'Sylheti', 'Hindi / Urdu', 'German', 'Japanese', 'Arabic', 'French'], { allowCustom: true, defaultOpen: false })}
        ${ratingMatrix('academics', 'softwareSkills', isBn ? 'সফটওয়্যার ও ল্যাব কম্পিউটিং দক্ষতা' : 'Software & Lab Computing Skills', SOFTWARE_TOOLS, GROWTH_TIERS_SW)}
      `;

      return `<div class="prf-grid">
        ${optSelect('academics', 'tuitionStatus', isBn ? 'টিউশন অবস্থা' : 'Tuition Status', [
          'Currently Teaching', 'Interested in Tuition', 'Has Available Tuition (Contact Me!)', 'Focusing on Study Only'
        ], { wide: true })}
        ${isTeaching ? `
          ${txtInput('academics', 'tuitionArea', isBn ? 'কোন এলাকায় টিউশন করাচ্ছেন?' : 'Tuition Area in Sylhet', { placeholder: 'e.g. Ambarkhana, Akhalia' })}
          ${txtInput('academics', 'tuitionClass', isBn ? 'কোন শ্রেণি/ব্যাচ পড়াচ্ছেন?' : 'Class / Level Teaching', { placeholder: 'e.g. Class 9-10 / HSC' })}
          ${txtInput('academics', 'tuitionSubjects', isBn ? 'কোন বিষয় পড়াচ্ছেন?' : 'Subjects Teaching', { placeholder: 'e.g. Biology, Chemistry, All Science', wide: true })}
        ` : ''}
        ${isInterestedTuition ? `
          ${txtInput('academics', 'tuitionPrefClass', isBn ? 'কোন শ্রেণি পড়াতে আগ্রহী?' : 'Preferred Class to Teach', { placeholder: 'e.g. Class 6-10 / HSC' })}
          ${txtInput('academics', 'tuitionPrefArea', isBn ? 'কোন এলাকায় পড়াতে চান?' : 'Interested Areas in Sylhet', { placeholder: 'e.g. Modina Market, Subidbazar' })}
          ${optSelect('academics', 'tuitionSubScope', isBn ? 'সব বিষয় নাকি নির্দিষ্ট বিষয় পড়াবেন?' : 'All Subjects or Specific Subjects?', ['All Science Subjects', 'Specific Subjects'], { wide: true })}
          ${isSpecificSubs ? togglePanel('academics', 'tuitionSpecificSubjects', isBn ? 'যেসব নির্দিষ্ট বিষয় পড়াতে চান' : 'Select Specific Subjects to Teach', ['Biology', 'Chemistry', 'Physics', 'Higher Math', 'General Math', 'General Science', 'English', 'ICT'], { allowCustom: true }) : ''}
        ` : ''}

        ${togglePanel('academics', 'strongCourses', isBn ? '১-১ ও ১-২ সেমিস্টারের শক্তিশালী কোর্স (শুধু 1-1 ও 1-2)' : 'Strong Courses (Strictly 1-1 & 1-2 Only)', courses11_12, { allowCustom: false })}
        ${togglePanel('academics', 'helpAreas', isBn ? 'যেসব বিষয়ে নিঃসংকোচে আপনার সাহায্য নেওয়া যাবে' : 'Areas People Can Ask Help Without Hesitation', [
          'Lab Reports & Practicals', 'Presentations & Slides', 'Python / Coding', 'Exam Prep & Viva',
          'Handwritten Notes', 'Cover Page & Formatting', 'Sylhet & Campus Guidance', 'Paper Reading & Research', 'Tuition & Study Tips'
        ], { allowCustom: true, defaultOpen: false })}

        <div class="prf-subh"><span>${isBn ? 'গবেষণার ক্ষেত্র ও নির্দিষ্ট টপিক' : 'Research Interests & Topic'}</span></div>
        ${togglePanel('academics', 'researchFields', isBn ? 'গবেষণার ক্ষেত্র' : 'Research Interests', RESEARCH_FIELDS, { allowCustom: true })}
        ${txtInput('academics', 'researchTopic', isBn ? 'নির্দিষ্ট রিসার্চ টপিক আগ্রহ' : 'Specific Research Topic Idea', { placeholder: 'e.g. Antibiotic stress resistance in E. coli', wide: true })}
        ${renderExtBox('ext.academics', isBn ? 'সুপারভাইজার, উচ্চশিক্ষা, অর্জন ও সফটওয়্যার দক্ষতা' : 'Supervisor, Abroad Goals, Achievements & Software Skills', isBn ? 'ঐচ্ছিক' : 'Extended', extAcadHtml)}
      </div>`;
    }

    if (secId === 'biotech') {
      const wantsJersey = profile.biotech.interestedInJersey === 'Yes';
      const extBioHtml = `
        ${optSelect('biotech', 'deptRename', isBn ? 'GEB-র নাম বদলাতে পারলে কী রাখতেন?' : 'Preferred Rename for GEB Department', [
          'Biotechnology and Genetic Engineering', 'Biotechnology and Biochemistry',
          'Molecular Biology and Genetic Engineering', 'Keep Current Name (GEB)', 'Custom'
        ], { customKey: 'deptRenameCustom', customPlaceholder: 'Suggest department name…', wide: true })}
        ${optSelect('biotech', 'favScientist', isBn ? 'প্রিয় বিজ্ঞানী' : 'Favourite Scientist', SCIENTISTS, { customKey: 'favScientistCustom' })}
        ${txtInput('biotech', 'favFoodSust', isBn ? 'SUST-এ প্রিয় খাবার' : 'Favourite Food in SUST', { placeholder: 'e.g. E-Tong tea, Food Court khichuri' })}
        ${optSelect('biotech', 'sleepSchedule', isBn ? 'ঘুমের সময়সূচি (রুমমেট খুঁজতে)' : 'Sleep Schedule (Roommate Finder)', [
          'Early Bird (10 PM – 6 AM)', 'Balanced (12 AM – 7 AM)', 'Night Owl (2 AM – 9 AM)', 'Nocturnal Lab Rat (3 AM+)'
        ], { wide: true })}
        ${togglePanel('biotech', 'sylhetVisited', isBn ? 'সিলেটের কোন কোন জায়গায় ঘুরেছেন?' : 'Sylhet Places Visited So Far', SYLHET_PLACES, { allowCustom: true })}
      `;

      return `<div class="prf-grid">
        ${optSelect('biotech', 'batchRole', isBn ? 'ব্যাচে আপনার ভূমিকা' : 'Batch Role', BATCH_ROLES)}
        ${optSelect('biotech', 'emergencyVolunteer', isBn ? 'জরুরি ভলান্টিয়ার সাড়া' : 'Emergency Volunteer Response', [
          'Yes, Ready to Help Anytime', 'Available Daytime', 'When Possible'
        ])}
        ${togglePanel('biotech', 'practicalSkills', isBn ? 'ইভেন্ট ও ক্রিয়েটিভ স্কিল (ইভেন্ট লঞ্চের জন্য)' : 'Practical Event & Creative Skills', PRACTICAL_SKILLS, { allowCustom: true })}
        ${togglePanel('biotech', 'sustClubs', isBn ? 'যুক্ত থাকা SUST ক্লাবসমূহ' : 'SUST Clubs Joined', SUST_CLUBS, { allowCustom: true })}

        <div class="prf-subh"><span>${isBn ? 'ব্যাচ টি-শার্ট/জার্সি ও বায়োটেক পছন্দ' : 'T-Shirt / Jersey & Biotech Favorites'}</span></div>
        ${optSelect('biotech', 'tshirtSize', isBn ? 'টি-শার্ট / জার্সি সাইজ' : 'T-Shirt / Jersey Size', ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'])}
        ${optSelect('biotech', 'interestedInJersey', isBn ? 'ব্যাচ জার্সি বানাতে ইচ্ছুক?' : 'Interested in Making a Batch Jersey?', ['Yes', 'Not Now'])}
        ${wantsJersey ? txtInput('biotech', 'jerseyName', isBn ? 'জার্সির পিছনের নাম' : 'Jersey Back Name', { placeholder: 'Name printed on jersey' }) : ''}
        ${wantsJersey ? txtInput('biotech', 'jerseyNumber', isBn ? 'জার্সি নম্বর' : 'Jersey Number', { placeholder: 'e.g. 22' }) : ''}
        ${optSelect('biotech', 'favBacteria', isBn ? 'প্রিয় ব্যাকটেরিয়া' : 'Favourite Bacteria', BACTERIA_LIST, { customKey: 'favBacteriaCustom' })}
        ${optSelect('biotech', 'favVirus', isBn ? 'প্রিয় ভাইরাস' : 'Favourite Virus', VIRUS_LIST, { customKey: 'favVirusCustom' })}
        ${optSelect('biotech', 'favFungus', isBn ? 'প্রিয় ছত্রাক' : 'Favourite Fungus', FUNGUS_LIST, { customKey: 'favFungusCustom' })}
        ${optSelect('biotech', 'favHangout', isBn ? 'ক্যাম্পাসের প্রিয় আড্ডাখানা' : 'Favourite SUST Hangout', [
          'E-Tong', 'B-Tong', 'Food Court', 'Gol Chottor', 'Chetona 71', 'Shaheed Minar', 'IICT Cafe', 'Central Library Chattar', 'Shah Paran Hall Road', 'Tilla / Hilltop', 'Custom'
        ], { customKey: 'favHangoutCustom' })}
        ${optSelect('biotech', 'foodAllergies', isBn ? 'খাবারে অ্যালার্জি (পিকনিক মেনু)' : 'Food Allergies (Batch Picnic)', [
          'None Known', 'Prawn / Shrimp', 'Beef', 'Hilsa / Fish', 'Brinjal / Eggplant', 'Nuts / Peanut', 'Dairy / Lactose', 'Gluten', 'Custom'
        ], { customKey: 'foodAllergiesCustom' })}
        ${optSelect('biotech', 'medicalConditions', isBn ? 'দীর্ঘমেয়াদি অসুস্থতা / অ্যালার্জি (ট্যুর সেফটি)' : 'Medical Allergies / Chronic Conditions', [
          'None Known', 'Asthma', 'Migraine', 'Dust Allergy', 'Sinusitis', 'Motion Sickness', 'Low Blood Pressure', 'Gastric / Acid Reflux', 'Custom'
        ], { customKey: 'medicalConditionsCustom' })}
        ${renderExtBox('ext.biotech', isBn ? 'আরও পছন্দ ও সিলেটে ভ্রমণ (বিজ্ঞানী, খাবার, ঘুম, ট্যুর স্পট)' : 'Fun Tags & Sylhet Places (Scientist, Food, Sleep, Places)', isBn ? 'ঐচ্ছিক' : 'Fun & Extra', extBioHtml)}
      </div>`;
    }

    if (secId === 'sports') {
      const sportsOn = profile.sports.interestedInSports === 'Yes';
      const cRole = profile.sports.cricketRole || '';
      const isBatter = cRole === 'Batter';
      const isBowler = cRole === 'Bowler';
      const isAllRounder = cRole === 'All-Rounder';
      const isKeeper = cRole === 'Wicket Keeper';
      const isPartTime = isBatter && profile.sports.partTimeBowler === 'Yes';
      const linksOn = profile.sports.shareTechSocialLinks === 'Yes';
      const extraLinks = Array.isArray(profile.sports.extraLinks) ? profile.sports.extraLinks : [];

      const extIcebreakers = `
        ${txtInput('sports', 'favMovie', isBn ? 'প্রিয় সিনেমা / সিরিজ' : 'Favourite Movie', { placeholder: 'Movie title' })}
        ${txtInput('sports', 'favBookSeries', isBn ? 'প্রিয় বই / সিরিজ' : 'Favourite Book Series', { placeholder: 'Book or series' })}
        ${txtInput('sports', 'favSong', isBn ? 'প্রিয় গান' : 'Favourite Song', { placeholder: 'Song title', wide: true })}
      `;

      return `<div class="prf-grid">
        ${optSelect('sports', 'interestedInSports', isBn ? 'খেলাধুলায় অংশগ্রহণ করতে আগ্রহী?' : 'Interested in Participating in Sports?', [
          { v: 'Yes', t: isBn ? 'হ্যাঁ, আমি খেলি / অংশ নিই' : 'Yes, I Play / Participate' },
          { v: 'Supporter', t: isBn ? 'না, তবে খেলা ভালোবাসি / সাপোর্টার' : 'Not Active Player / Supporter' }
        ], { wide: true })}

        ${sportsOn ? `
          ${optSelect('sports', 'cricketRole', isBn ? 'ক্রিকেটে ভূমিকা' : 'Cricket Role', ['Batter', 'Bowler', 'All-Rounder', 'Wicket Keeper', 'Water Boy & Cheer Squad'])}
          ${isBatter || isAllRounder || isKeeper ? optSelect('sports', 'cricketBattingPos', isBn ? 'ব্যাটিং অর্ডার' : 'Batting Order', ['Opener', 'Top Order (1–3)', 'Middle Order (4–6)', 'Finisher (6–7)', 'Lower Order']) : ''}
          ${isBatter ? optSelect('sports', 'partTimeBowler', isBn ? 'পার্ট-টাইম বোলিং করেন?' : 'Part-Time Bowler?', ['No', 'Yes']) : ''}
          ${isPartTime ? optSelect('sports', 'partTimeBowlingStyle', isBn ? 'পার্ট-টাইম বোলিং ধরন' : 'Part-Time Bowling Style', ['Right-Arm Off-Spin', 'Right-Arm Medium', 'Left-Arm Orthodox Spin', 'Left-Arm Medium', 'Leg-Spin']) : ''}
          ${isBowler || isAllRounder ? optSelect('sports', 'cricketBowlerType', isBn ? 'মেইন বোলারের ধরন' : 'Main Bowler Type', ['Fast Bowler', 'Medium Pace Bowler', 'Off-Spin Bowler', 'Leg-Spin Bowler', 'Left-Arm Orthodox Spin', 'Left-Arm Chinaman / Unorthodox']) : ''}
          ${isBowler || isAllRounder ? optSelect('sports', 'cricketBowlingArm', isBn ? 'ডান হাত নাকি বাম হাত বোলার?' : 'Bowling Arm (Right / Left)', ['Right-Arm', 'Left-Arm']) : ''}
          ${optSelect('sports', 'footballPosition', isBn ? 'ফুটবল পজিশন' : 'Football Position', ['Forward / Striker', 'Winger', 'Attacking Midfielder', 'Central Midfielder', 'Defensive Midfielder', 'Defender / Center Back', 'Full Back', 'Goalkeeper', 'Supporter'])}
          ${ratingMatrix('sports', 'sportsRatings', isBn ? 'সাঁতার ও অন্যান্য খেলাধুলা' : 'Swimming & Other Sports', SPORTS_ACTIVITIES, GROWTH_TIERS_TALENT)}
        ` : ''}

        ${ratingMatrix('sports', 'culturalRatings', isBn ? 'সাংস্কৃতিক প্রতিভা' : 'Cultural Talents', CULTURAL_TALENTS, GROWTH_TIERS_TALENT)}
        ${togglePanel('sports', 'esports', isBn ? 'ই-স্পোর্টস গেমস (একাধিক বা না)' : 'E-Sports Games (Select Multiple or None)', ESPORTS, { allowCustom: true, exclusiveItem: "None / Don't Play", customPlaceholder: 'Add another e-sport / game…' })}
        ${txtInput('sports', 'esportsId', isBn ? 'গেমিং আইডি / ইউজারনেম (ঐচ্ছিক)' : 'Gaming IDs / Tags (Optional)', { placeholder: 'e.g. eFootball / Chess.com ID' })}
        ${togglePanel('sports', 'hobbies', isBn ? 'শখসমূহ' : 'Hobbies', HOBBIES, { allowCustom: true, customPlaceholder: 'Add custom hobby…' })}

        <div class="prf-subh"><span>${isBn ? 'সোশ্যাল মিডিয়া ও টেক লিংক' : 'Social & Tech Profile Links'}</span></div>
        ${optSelect('sports', 'shareTechSocialLinks', isBn ? 'সোশ্যাল মিডিয়া ও টেক লিংক যুক্ত করতে চান?' : 'Interested in Adding Social & Tech Profile Links?', [
          { v: 'Yes', t: isBn ? 'হ্যাঁ, লিংক যুক্ত করবো' : 'Yes, Add My Links' },
          { v: 'No', t: isBn ? 'না, এখন নয়' : 'No, Skip Links' }
        ], { wide: true })}

        ${linksOn ? `
          ${txtInput('sports', 'facebookUrl', 'Facebook Link', { placeholder: 'https://facebook.com/...' })}
          ${txtInput('sports', 'instagramUrl', 'Instagram Link', { placeholder: 'https://instagram.com/...' })}
          ${txtInput('sports', 'twitterUrl', 'Twitter / X Link', { placeholder: 'https://x.com/...' })}
          ${txtInput('sports', 'linkedinUrl', 'LinkedIn Link', { placeholder: 'https://linkedin.com/in/...' })}
          ${txtInput('sports', 'githubUrl', 'GitHub Profile', { placeholder: 'https://github.com/...' })}
          ${txtInput('sports', 'kaggleUrl', 'Kaggle Profile', { placeholder: 'https://kaggle.com/...' })}
          ${txtInput('sports', 'leetcodeUrl', 'LeetCode Profile', { placeholder: 'https://leetcode.com/...' })}
          ${txtInput('sports', 'portfolioUrl', isBn ? 'পোর্টফোলিও / ইউটিউব লিংক' : 'Portfolio / Website / YouTube', { placeholder: 'https://...' })}
          <div class="prf-fcard wide">
            <div class="prf-fhead">
              <span class="prf-flbl">${isBn ? 'অতিরিক্ত একাধিক লিংক (যত খুশি যোগ করুন)' : 'Additional Custom Links (Add Multiple)'}</span>
              ${fVisBtn('sports', 'extraLinks')}
            </div>
            <div class="prf-links-list">
              ${extraLinks.map((lnk, idx) => `<div class="prf-link-row">
                <input type="text" class="fld" placeholder="Label (e.g. Behance)" value="${esc(lnk.label || '')}" data-xlink-idx="${idx}" data-xlink-prop="label">
                <input type="url" class="fld" placeholder="https://..." value="${esc(lnk.url || '')}" data-xlink-idx="${idx}" data-xlink-prop="url">
                <button type="button" class="btn ghost sm" data-xlink-del="${idx}">×</button>
              </div>`).join('')}
              <div><button type="button" class="btn ghost sm" id="prfAddExtraLink">+ ${isBn ? 'আরেকটি লিংক যোগ করুন' : 'Add Another Link'}</button></div>
            </div>
          </div>
        ` : ''}
        ${renderExtBox('ext.sports', isBn ? 'ফান আইসব্রেকার ট্যাগ (প্রিয় সিনেমা, বই, গান)' : 'Icebreaker Tags (Favourite Movie, Book, Song)', isBn ? 'ফান ট্যাগ' : 'Icebreakers', extIcebreakers)}
      </div>`;
    }

    // Sector 8: Interactive Touch/Mouse Signature Pad
    const sigPath = profile.signature?.svgPath || '';
    return `<div class="prf-sig-wrap">
      <div class="prf-fcard">
        <div class="prf-fhead">
          <span class="prf-flbl">${isBn ? 'টাচ বা মাউস দিয়ে স্বাক্ষর আঁকুন (ভেক্টর)' : 'Draw Your Signature (Touch / Stylus / Mouse)'}</span>
          ${fVisBtn('signature', 'svgPath')}
        </div>
        <canvas id="prfSigCanvas" class="prf-sig-canvas" width="420" height="140"></canvas>
        <div class="frow">
          <button type="button" class="btn ghost sm" id="prfSigUndo">${isBn ? 'আগের দাগ মুছুন' : 'Undo Stroke'}</button>
          <button type="button" class="btn ghost sm" id="prfSigClear">${isBn ? 'সব মুছুন' : 'Clear'}</button>
        </div>
        <p class="count" style="margin:0">${isBn ? 'আপনার স্বাক্ষর হালকা SVG ভেক্টর পথ হিসেবে নিরাপদে সেভ হয়।' : 'Stored as crisp lightweight SVG vector paths (not an image upload).'}</p>
      </div>
      <div class="prf-fcard">
        <div class="prf-fhead">
          <span class="prf-flbl">${isBn ? 'লাইভ SVG প্রিভিউ' : 'Live Vector Preview'}</span>
        </div>
        <div class="prf-sig-preview" id="prfSigPreview">
          ${sigPath
            ? `<svg viewBox="0 0 420 140" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${esc(sigPath)}"/></svg>`
            : `<span class="count">${isBn ? 'বাম পাশের বক্সে স্বাক্ষর আঁকলে এখানে দেখাবে' : 'Draw inside the pad on the left to preview'}</span>`}
        </div>
      </div>
    </div>`;
  }

  function strokesToSvgPath(strokes) {
    return strokes.map(pts => {
      if (!pts.length) return '';
      if (pts.length === 1) return `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} l0.5 0.5`;
      return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    }).filter(Boolean).join(' ');
  }

  function bindSignatureCanvas() {
    const canvas = document.getElementById('prfSigCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    function redraw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      ctx.strokeStyle = isDark ? '#F1F5F9' : '#0F172A';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (sigStrokes.length) {
        sigStrokes.forEach(pts => {
          if (!pts.length) return;
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
          if (pts.length === 1) ctx.lineTo(pts[0].x + 0.5, pts[0].y + 0.5);
          ctx.stroke();
        });
      } else if (profile.signature?.svgPath) {
        try { ctx.stroke(new Path2D(profile.signature.svgPath)); } catch (_) {}
      }
    }
    redraw();

    let drawing = false;
    let activePts = [];

    function pointFromEvent(e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(canvas.width, ((e.clientX - r.left) / r.width) * canvas.width)),
        y: Math.max(0, Math.min(canvas.height, ((e.clientY - r.top) / r.height) * canvas.height))
      };
    }

    function commitStrokes() {
      const pathStr = strokesToSvgPath(sigStrokes);
      profile.signature = {
        svgPath: pathStr,
        width: 420,
        height: 140,
        strokeCount: sigStrokes.length,
        updatedAt: new Date().toISOString()
      };
      saveDraftLocal();
      const prev = document.getElementById('prfSigPreview');
      if (prev) {
        prev.innerHTML = pathStr
          ? `<svg viewBox="0 0 420 140" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${esc(pathStr)}"/></svg>`
          : `<span class="count">${getLang() === 'bn' ? 'স্বাক্ষর মুছে ফেলা হয়েছে' : 'Signature cleared'}</span>`;
      }
    }

    canvas.onpointerdown = e => {
      e.preventDefault();
      if (canvas.setPointerCapture) try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      drawing = true;
      activePts = [pointFromEvent(e)];
      sigStrokes.push(activePts);
      redraw();
    };
    canvas.onpointermove = e => {
      if (!drawing) return;
      e.preventDefault();
      const pt = pointFromEvent(e);
      const last = activePts[activePts.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 1.8) {
        activePts.push(pt);
        redraw();
      }
    };
    const stop = () => {
      if (!drawing) return;
      drawing = false;
      commitStrokes();
    };
    canvas.onpointerup = stop;
    canvas.onpointercancel = stop;

    const undoBtn = document.getElementById('prfSigUndo');
    if (undoBtn) undoBtn.onclick = () => { sigStrokes.pop(); redraw(); commitStrokes(); };
    const clrBtn = document.getElementById('prfSigClear');
    if (clrBtn) {
      clrBtn.onclick = () => {
        sigStrokes = [];
        profile.signature = { svgPath: '', width: 420, height: 140, strokeCount: 0, updatedAt: '' };
        saveDraftLocal();
        redraw();
        commitStrokes();
      };
    }
  }

  const resolveVal = (obj, k, customK) => {
    if (!obj) return '';
    const v = String(obj[k] || '').trim();
    if (!v) return '';
    if (v === 'Custom' && customK) return String(obj[customK] || '').trim() || 'Custom';
    return v;
  };

  function getRegNo(p) {
    return String(p?.identity?.regNumber || '').trim();
  }

  function sortStudentsSerial(list) {
    return list.slice().sort((a, b) => {
      const ra = getRegNo(a);
      const rb = getRegNo(b);
      if (ra && rb && ra !== rb) return ra.localeCompare(rb, undefined, { numeric: true });
      if (ra && !rb) return -1;
      if (!ra && rb) return 1;
      return String(a.displayName || '').localeCompare(String(b.displayName || ''));
    });
  }

  function getBirthdayDisplay(p) {
    if (p?.identity?.dobMonthDay) {
      return {
        label: p.identity.dobMonthDay,
        month: Number(p.identity.dobMonth) || 99,
        day: Number(p.identity.dobDay) || 99
      };
    }
    const parsed = extractMonthDay(p?.identity?.dob);
    return parsed.monthDay
      ? { label: parsed.monthDay, month: parsed.dobMonth, day: parsed.dobDay }
      : { label: '', month: 99, day: 99 };
  }

  function buildGroups(list, extractor) {
    const map = new Map();
    list.forEach(p => {
      const entries = extractor(p);
      entries.forEach(entry => {
        if (!entry || !entry.label) return;
        const key = String(entry.label).trim();
        if (!key) return;
        if (!map.has(key)) map.set(key, []);
        map.get(key).push({ p, sub: entry.sub || '' });
      });
    });
    return Array.from(map.entries())
      .map(([label, members]) => ({ label, members: members.slice().sort((a, b) => String(a.p.displayName || '').localeCompare(String(b.p.displayName || ''))) }))
      .sort((a, b) => b.members.length - a.members.length || a.label.localeCompare(b.label));
  }

  function renderGroupSection(title, subtitle, groups, isBn, emptyMsg) {
    return `<section class="prf-hd-sec">
      <div class="prf-hd-sec-head">
        <h4>${esc(title)}</h4>
        <span class="prf-hd-sec-meta">${esc(subtitle)}</span>
      </div>
      ${!groups.length
        ? `<div class="count">${esc(emptyMsg || (isBn ? 'এই সেক্টরে এখনো কোনো তথ্য পাবলিক বা যুক্ত করা হয়নি' : 'No entries available yet'))}</div>`
        : `<div class="prf-grp-grid">
            ${groups.map(g => `<article class="prf-grp-card">
              <div class="prf-grp-hd">
                <b>${esc(g.label)}</b>
                <span class="prf-grp-cnt">${isBn ? `${bnNum(g.members.length)} জন` : `${g.members.length}`}</span>
              </div>
              <div class="prf-member-list">
                ${g.members.map((m, idx) => {
                  const reg = getRegNo(m.p);
                  const subTxt = m.sub || reg || '';
                  return `<button type="button" class="prf-member-btn" data-view-profile="${esc(m.p.uid)}">
                    <span class="prf-member-name">
                      <span class="prf-member-ix">${String(idx + 1).padStart(2, '0')}</span>
                      <strong>${esc(m.p.displayName || 'Student')}</strong>
                    </span>
                    ${subTxt ? `<span class="prf-member-sub">${esc(subTxt)}</span>` : ''}
                  </button>`;
                }).join('')}
              </div>
            </article>`).join('')}
          </div>`}
    </section>`;
  }

  function buildVCardText(p) {
    const name = String(p?.displayName || p?.identity?.fullName || 'GENESIS 22 Student').trim();
    const parts = name.split(/\s+/);
    const last = parts.length > 1 ? parts[parts.length - 1] : '';
    const first = parts.length > 1 ? parts.slice(0, -1).join(' ') : name;
    const reg = getRegNo(p);
    const phone = String(p?.contact?.phone || '').trim();
    const wa = String(p?.contact?.whatsapp || '').trim();
    const emg = String(p?.contact?.emergencyContact || '').trim();
    const rel = resolveVal(p?.contact, 'emergencyRelation', 'emergencyRelationCustom');
    const bg = String(p?.bloodGroup || p?.identity?.bloodGroup || '').trim();
    const area = resolveVal(p?.residence, 'sylhetArea', 'sylhetAreaCustom');
    const noteParts = [
      reg ? `Reg: ${reg}` : '',
      bg ? `Blood: ${bg}` : '',
      area ? `Sylhet: ${area}` : '',
      emg ? `Emergency: ${emg}${rel ? ' (' + rel + ')' : ''}` : ''
    ].filter(Boolean);

    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${name}`,
      `N:${last};${first};;;`,
      'ORG:SUST - Department of GEB (GENESIS 22)',
      `TITLE:${String(p?.batchRole || p?.biotech?.batchRole || 'GEB 2025-26 Student').trim()}`
    ];
    if (phone) lines.push(`TEL;TYPE=CELL:${phone}`);
    if (wa && wa !== phone) lines.push(`TEL;TYPE=HOME:${wa}`);
    if (!phone && !wa && emg) lines.push(`TEL;TYPE=CELL:${emg}`);
    if (area) lines.push(`ADR;TYPE=HOME:;;${area};Sylhet;;Bangladesh`);
    if (noteParts.length) lines.push(`NOTE:${noteParts.join(' | ')}`);
    lines.push('END:VCARD');
    return lines.join('\r\n');
  }

  function downloadStudentVCard(p) {
    if (!p) return;
    const vcf = buildVCardText(p);
    const safeName = String(p.displayName || p.identity?.fullName || 'Student').replace(/[^a-zA-Z0-9_-]+/g, '_');
    try {
      const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeName}-GENESIS22.vcf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(getLang() === 'bn' ? `${p.displayName || 'শিক্ষার্থী'} কন্টাক্ট (.vcf) সেভ হয়েছে` : `Saved ${p.displayName || 'student'} contact (.vcf)`);
    } catch (err) {
      console.error(err);
    }
  }

  function exportContactsCsv(list) {
    const headers = ['Serial', 'Name', 'Reg No', 'Blood Group', 'Phone', 'WhatsApp', 'Emergency Contact', 'Emergency Relation', 'Sylhet Area'];
    const csvCell = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const rows = sortStudentsSerial(list)
      .filter(p => p.contact?.phone || p.contact?.whatsapp || p.contact?.emergencyContact)
      .map((p, idx) => [
        idx + 1,
        p.displayName || '',
        getRegNo(p),
        p.bloodGroup || p.identity?.bloodGroup || '',
        p.contact?.phone || '',
        p.contact?.whatsapp || '',
        p.contact?.emergencyContact || '',
        resolveVal(p.contact, 'emergencyRelation', 'emergencyRelationCustom'),
        resolveVal(p.residence, 'sylhetArea', 'sylhetAreaCustom')
      ].map(csvCell).join(','));
    const csv = '\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\n');
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'GENESIS22-Public-Contacts.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(getLang() === 'bn' ? 'পাবলিক কন্টাক্ট CSV ডাউনলোড হয়েছে' : 'Public contacts CSV exported');
    } catch (err) {
      console.error(err);
    }
  }

  function renderContactsSection(list, isBn) {
    const withAny = list.filter(p => p.contact?.phone || p.contact?.whatsapp || p.contact?.emergencyContact);
    return `<section class="prf-hd-sec">
      <div class="prf-hd-sec-head">
        <h4>${isBn ? 'শিক্ষার্থী ও জরুরি যোগাযোগ নম্বর (Student & Emergency Directory)' : 'Student Contacts & Separate Emergency Contact Roster'}</h4>
        <div class="frow">
          <span class="prf-hd-sec-meta">${isBn ? `${bnNum(withAny.length)} জন পাবলিক নম্বর শেয়ার করেছেন` : `${withAny.length} with shared contacts`}</span>
          ${withAny.length ? `<button type="button" class="btn ghost sm" id="dirExportContactsCsv">${isBn ? 'কন্টাক্ট CSV' : 'Export Contacts CSV'}</button>` : ''}
        </div>
      </div>
      ${!withAny.length
        ? `<div class="count">${isBn ? 'কেউ এখনো যোগাযোগ বা জরুরি নম্বর Public করেননি' : 'No public contact numbers shared yet'}</div>`
        : `<div class="prf-table-wrap">
            <table class="prf-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>${isBn ? 'শিক্ষার্থীর নাম ও রেজি' : 'Student & Reg'}</th>
                  <th>${isBn ? 'শিক্ষার্থীর নম্বর (Phone / WA)' : 'Student Contact'}</th>
                  <th>${isBn ? 'জরুরি যোগাযোগ নম্বর (Emergency)' : 'Emergency Contact'}</th>
                  <th>${isBn ? 'সম্পর্ক ও সেভ' : 'Relation & Save'}</th>
                </tr>
              </thead>
              <tbody>
                ${withAny.map((p, idx) => {
                  const phone = String(p.contact?.phone || '').trim();
                  const wa = String(p.contact?.whatsapp || '').trim();
                  const emg = String(p.contact?.emergencyContact || '').trim();
                  const rel = resolveVal(p.contact, 'emergencyRelation', 'emergencyRelationCustom');
                  const reg = getRegNo(p);
                  return `<tr>
                    <td class="prf-mono">${String(idx + 1).padStart(2, '0')}</td>
                    <td>
                      <button type="button" class="prf-tbl-link" data-view-profile="${esc(p.uid)}">${esc(p.displayName || 'Student')}</button>
                      ${reg ? `<span class="prf-rel-sub prf-mono">${esc(reg)}</span>` : ''}
                    </td>
                    <td>
                      ${phone ? `<a class="prf-call-link" href="tel:${esc(phone)}">${esc(phone)}</a>` : '<span class="count">—</span>'}
                      ${wa && wa !== phone ? `<span class="prf-rel-sub prf-mono">WA: ${esc(wa)}</span>` : ''}
                    </td>
                    <td>${emg ? `<a class="prf-call-link" href="tel:${esc(emg)}">${esc(emg)}</a>` : '<span class="count">—</span>'}</td>
                    <td>
                      <div>${rel ? esc(rel) : '<span class="count">—</span>'}</div>
                      <button type="button" class="btn ghost sm" style="margin-top:4px" data-vcf-uid="${esc(p.uid)}">${isBn ? 'সেভ .vcf' : 'Save .vcf'}</button>
                    </td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>`}
    </section>`;
  }

  function getDaysUntilBirthday(month, day) {
    if (!month || !day || month > 12 || day > 31) return 999;
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let target = new Date(now.getFullYear(), month - 1, day);
    if (target < todayStart) target = new Date(now.getFullYear() + 1, month - 1, day);
    return Math.round((target.getTime() - todayStart.getTime()) / 86400000);
  }

  function renderBirthdaySpotlight(list, isBn) {
    const upcoming = list
      .map(p => {
        const bd = getBirthdayDisplay(p);
        const daysAway = getDaysUntilBirthday(bd.month, bd.day);
        return { p, bd, daysAway };
      })
      .filter(x => x.bd.label && x.daysAway <= 7)
      .sort((a, b) => a.daysAway - b.daysAway);

    if (!upcoming.length) return '';
    return `<div class="prf-spotlight">
      <div class="prf-spotlight-hd">
        <b>${isBn ? 'আজ ও আগামী ৭ দিনের জন্মদিন' : 'Birthday Spotlight (Today & Next 7 Days)'}</b>
        <small>${isBn ? `${bnNum(upcoming.length)} জন` : `${upcoming.length} upcoming`}</small>
      </div>
      <div class="prf-spotlight-items">
        ${upcoming.map(x => {
          const ph = x.p.contact?.whatsapp || x.p.contact?.phone || '';
          const wishUrl = makeWaUrl(ph, `Happy Birthday ${x.p.displayName || ''}! Wishes from GENESIS 22 (GEB 25-26), SUST.`);
          const tag = x.daysAway === 0
            ? (isBn ? 'আজ জন্মদিন!' : 'Today!')
            : (isBn ? `${bnNum(x.daysAway)} দিন বাকি` : `In ${x.daysAway}d`);
          return `<div class="prf-spot-row">
            <div class="prf-spot-row-main">
              <button type="button" class="prf-tbl-link" data-view-profile="${esc(x.p.uid)}">${esc(x.p.displayName || 'Student')}</button>
              <span class="prf-mono">${esc(x.bd.label)} · ${esc(tag)}</span>
            </div>
            ${wishUrl ? `<a class="prf-wa-link" href="${esc(wishUrl)}" target="_blank" rel="noopener">${isBn ? 'শুভেচ্ছা পাঠান' : 'Send Wish'}</a>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }

  function renderTravelBuddySpotlight(list, isBn) {
    const u = getAuthUser();
    const myDistrict = String(profile.residence?.homeDistrict || '').trim();
    const myBuses = Array.isArray(profile.residence?.commonBuses) ? profile.residence.commonBuses : [];
    if (!myDistrict && !myBuses.length) return '';

    const buddies = list.filter(p => {
      if (u && p.uid === u.uid) return false;
      const hd = String(p.residence?.homeDistrict || '').trim();
      const vd = String(p.residence?.viaDhakaDistrict || '').trim();
      const pb = Array.isArray(p.residence?.commonBuses) ? p.residence.commonBuses : [];
      const sameDist = myDistrict && (hd === myDistrict || vd === myDistrict);
      const sharedBus = myBuses.some(b => pb.includes(b));
      return sameDist || sharedBus;
    });

    if (!buddies.length) return '';
    return `<div class="prf-spotlight">
      <div class="prf-spotlight-hd">
        <b>${isBn ? 'তোমার রুট ও বাসের সহযাত্রী' : 'Your Route & Bus Travel Buddies'}</b>
        <small>${isBn ? `${bnNum(buddies.length)} জন` : `${buddies.length} matches`}</small>
      </div>
      <div class="prf-spotlight-items">
        ${buddies.slice(0, 4).map(p => {
          const hd = p.residence?.homeDistrict || p.residence?.viaDhakaDistrict || '';
          const pb = Array.isArray(p.residence?.commonBuses) ? p.residence.commonBuses.join(', ') : '';
          const ph = p.contact?.whatsapp || p.contact?.phone || '';
          const wa = makeWaUrl(ph, `Hi ${p.displayName || ''}, GENESIS 22 (GEB 25-26) থেকে বলছি—বাড়ি যাওয়ার বাস/রুট নিয়ে কথা বলতে চাই।`);
          return `<div class="prf-spot-row">
            <div class="prf-spot-row-main">
              <button type="button" class="prf-tbl-link" data-view-profile="${esc(p.uid)}">${esc(p.displayName || 'Student')}</button>
              <span>${esc([hd, pb].filter(Boolean).join(' · '))}</span>
            </div>
            ${wa ? `<a class="prf-wa-link" href="${esc(wa)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }

  function renderBloodAndBirthdaySection(list, isBn) {
    const filteredDonors = dirFilter.readyBloodOnly
      ? list.filter(p => {
          const r = getBloodReadiness(p, isBn);
          return r && r.ready;
        })
      : list;

    const bloodGroups = buildGroups(filteredDonors, p => {
      const bg = p.bloodGroup || p.identity?.bloodGroup;
      if (!bg) return [];
      const hosp = resolveVal(p.identity, 'nearestHospital', 'nearestHospitalCustom');
      const ready = getBloodReadiness(p, isBn);
      const hospShort = hosp ? hosp.split('(')[0].trim() : '';
      const note = ready ? `${ready.statusText}${hospShort ? ' · ' + hospShort : ''}` : hospShort;
      return [{ label: bg, sub: note }];
    });

    const donorRows = filteredDonors
      .filter(p => p.bloodGroup || p.identity?.bloodGroup)
      .sort((a, b) => {
        const ra = getBloodReadiness(a, isBn);
        const rb = getBloodReadiness(b, isBn);
        return (rb?.ready ? 1 : 0) - (ra?.ready ? 1 : 0);
      });

    const bdayList = list
      .map(p => ({ p, bd: getBirthdayDisplay(p) }))
      .filter(x => x.bd.label)
      .sort((a, b) => a.bd.month - b.bd.month || a.bd.day - b.bd.day || String(a.p.displayName || '').localeCompare(String(b.p.displayName || '')));

    const monthGroupsMap = new Map();
    bdayList.forEach(item => {
      const mName = MONTH_NAMES[item.bd.month - 1] || 'Other';
      if (!monthGroupsMap.has(mName)) monthGroupsMap.set(mName, []);
      monthGroupsMap.get(mName).push({ p: item.p, sub: item.bd.label });
    });
    const monthGroups = Array.from(monthGroupsMap.entries()).map(([label, members]) => ({ label, members }));

    return `${renderGroupSection(
      isBn ? 'রক্তের গ্রুপ ভিত্তিক ডিরেক্টরি (৯০ দিনের মেডিকেল কুলডাউনসহ)' : 'Blood Group Directory (with 90-Day Medical Readiness)',
      isBn ? `${bnNum(bloodGroups.reduce((a, g) => a + g.members.length, 0))} জনের তথ্য উন্মুক্ত` : `${bloodGroups.reduce((a, g) => a + g.members.length, 0)} students listed`,
      bloodGroups,
      isBn,
      isBn ? 'কেউ এখনো রক্তের গ্রুপ পাবলিক করেননি' : 'No public blood groups yet'
    )}
    ${donorRows.length ? `<section class="prf-hd-sec">
      <div class="prf-hd-sec-head">
        <h4>${isBn ? 'রক্তদাতা প্রস্তুতি ও জরুরি যোগাযোগ তালিকা' : 'Blood Donor Readiness & Direct SOS Contact'}</h4>
        <div class="frow">
          <button type="button" class="btn ghost sm" data-copy-blood-sos>${isBn ? 'প্রস্তুত দাতা তালিকা কপি' : 'Copy Ready Donors'}</button>
          <button type="button" class="btn ghost sm" id="dirReadyBloodToggle">${dirFilter.readyBloodOnly
            ? (isBn ? 'সব দাতা দেখান' : 'Show All Donors')
            : (isBn ? 'শুধু প্রস্তুত দাতা (৯০+ দিন)' : 'Ready Donors Only (90d+)')}</button>
        </div>
      </div>
      <div class="prf-table-wrap"><table class="prf-table">
        <thead><tr>
          <th>#</th>
          <th>${isBn ? 'শিক্ষার্থী ও রেজি' : 'Student & Reg'}</th>
          <th>${isBn ? 'গ্রুপ' : 'Group'}</th>
          <th>${isBn ? 'প্রস্তুতি অবস্থা' : '90d Readiness'}</th>
          <th>${isBn ? 'হাসপাতাল' : 'Nearest Hospital'}</th>
          <th>${isBn ? 'জরুরি পিং' : 'SOS Contact'}</th>
        </tr></thead>
        <tbody>
          ${donorRows.map((p, i) => {
            const bg = p.bloodGroup || p.identity?.bloodGroup;
            const r = getBloodReadiness(p, isBn);
            const hosp = resolveVal(p.identity, 'nearestHospital', 'nearestHospitalCustom');
            const ph = p.contact?.phone || '';
            const wa = makeWaUrl(p.contact?.whatsapp || ph, `Emergency Blood Request (${bg}) from GENESIS 22 (GEB 25-26), SUST. Are you available to donate near ${hosp || 'Sylhet'}?`);
            return `<tr>
              <td class="prf-mono">${String(i + 1).padStart(2, '0')}</td>
              <td><button type="button" class="prf-tbl-link" data-view-profile="${esc(p.uid)}">${esc(p.displayName || 'Student')}</button>${getRegNo(p) ? `<span class="prf-rel-sub prf-mono">${esc(getRegNo(p))}</span>` : ''}</td>
              <td class="prf-mono"><b>${esc(bg)}</b></td>
              <td><span class="${r?.ready ? 'prf-state-ready' : 'prf-state-cool'}">${esc(r?.statusText || '—')}</span></td>
              <td>${esc(hosp ? hosp.split('(')[0].trim() : '—')}</td>
              <td>
                ${ph ? `<a class="prf-call-link" href="tel:${esc(ph)}">${esc(ph)}</a>` : ''}
                ${wa ? `<a class="prf-wa-link" href="${esc(wa)}" target="_blank" rel="noopener">${ph ? ' · ' : ''}SOS WhatsApp</a>` : (!ph ? '<span class="count">—</span>' : '')}
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table></div>
    </section>` : ''}
    ${renderGroupSection(
      isBn ? 'ব্যাচ জন্মদিন ক্যালেন্ডার (শুধু তারিখ ও মাস — সাল গোপন)' : 'Batch Birthday Calendar (Date & Month Only)',
      isBn ? `${bnNum(bdayList.length)} জন শিক্ষার্থীর জন্মদিন` : `${bdayList.length} birthdays recorded`,
      monthGroups,
      isBn,
      isBn ? 'কারো জন্মতারিখ এখনো যুক্ত করা হয়নি' : 'No birthdays saved yet'
    )}`;
  }

  function renderTuitionSection(list, isBn) {
    const extraTuition = list.filter(p => (p.tuitionStatus || p.academics?.tuitionStatus || '').includes('Has Available Tuition'));
    const interestedTuition = list.filter(p => (p.tuitionStatus || p.academics?.tuitionStatus || '') === 'Interested in Tuition');
    const teachingNow = list.filter(p => (p.tuitionStatus || p.academics?.tuitionStatus || '') === 'Currently Teaching');

    // Smart Area Tuition Auto-Matcher
    const smartMatches = [];
    extraTuition.forEach(provider => {
      const pArea = String(provider.academics?.tuitionArea || provider.residence?.sylhetArea || '').trim().toLowerCase();
      if (!pArea) return;
      interestedTuition.forEach(seeker => {
        const sArea = String(seeker.academics?.tuitionPrefArea || seeker.residence?.sylhetArea || '').trim().toLowerCase();
        if (!sArea) return;
        const pTokens = pArea.split(/[\s,\/]+/).filter(t => t.length >= 3);
        const matched = pArea.includes(sArea) || sArea.includes(pArea) || pTokens.some(tok => sArea.includes(tok));
        if (matched) smartMatches.push({ provider, seeker, area: provider.academics?.tuitionArea || seeker.academics?.tuitionPrefArea });
      });
    });

    const renderTuitionRows = (rows, mode) => !rows.length
      ? `<div class="count">${isBn ? 'এই তালিকায় বর্তমানে কেউ নেই' : 'None in this category yet'}</div>`
      : `<div class="prf-table-wrap"><table class="prf-table">
          <thead><tr>
            <th>#</th>
            <th>${isBn ? 'নাম ও রেজি' : 'Student & Reg'}</th>
            <th>${isBn ? 'এলাকা ও শ্রেণি' : 'Area & Class'}</th>
            <th>${isBn ? 'বিষয়সমূহ' : 'Subjects'}</th>
            <th>${isBn ? 'যোগাযোগ' : 'Contact'}</th>
          </tr></thead>
          <tbody>
            ${rows.map((p, i) => {
              const ac = p.academics || {};
              const area = mode === 'interested' ? (ac.tuitionPrefArea || 'Sylhet') : (ac.tuitionArea || 'Sylhet');
              const cls = mode === 'interested' ? (ac.tuitionPrefClass || '—') : (ac.tuitionClass || '—');
              const subs = mode === 'interested'
                ? (ac.tuitionSubScope === 'Specific Subjects' && Array.isArray(ac.tuitionSpecificSubjects) && ac.tuitionSpecificSubjects.length ? ac.tuitionSpecificSubjects.join(', ') : (ac.tuitionSubScope || 'All Science Subjects'))
                : (ac.tuitionSubjects || 'Science / All');
              const ph = String(p.contact?.phone || '').trim();
              const wa = makeWaUrl(p.contact?.whatsapp || ph, mode === 'available'
                ? `হাই ${p.displayName || ''}, GENESIS 22 থেকে বলছি—আপনার কাছে থাকা অতিরিক্ত টিউশনটি সম্পর্কে জানতে চাই।`
                : `হাই ${p.displayName || ''}, GENESIS 22 থেকে বলছি—টিউশন সংক্রান্ত বিষয়ে কথা বলতে চাই।`);
              const reg = getRegNo(p);
              return `<tr>
                <td class="prf-mono">${String(i + 1).padStart(2, '0')}</td>
                <td><button type="button" class="prf-tbl-link" data-view-profile="${esc(p.uid)}">${esc(p.displayName || 'Student')}</button>${reg ? `<span class="prf-rel-sub prf-mono">${esc(reg)}</span>` : ''}</td>
                <td><b>${esc(area)}</b><span class="prf-rel-sub">${esc(cls)}</span></td>
                <td>${esc(subs)}</td>
                <td>
                  ${ph ? `<a class="prf-call-link" href="tel:${esc(ph)}">${esc(ph)}</a>` : ''}
                  ${wa ? `<a class="prf-wa-link" href="${esc(wa)}" target="_blank" rel="noopener">${ph ? ' · ' : ''}WhatsApp</a>` : (!ph ? '<span class="count">View Card</span>' : '')}
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table></div>`;

    return `${smartMatches.length ? `<div class="prf-spotlight">
      <div class="prf-spotlight-hd">
        <b>${isBn ? 'স্মার্ট এলাকা টিউশন ম্যাচমেকার' : 'Smart Sylhet Area Tuition Matches'}</b>
        <small>${isBn ? `${bnNum(smartMatches.length)}টি মিল পাওয়া গেছে` : `${smartMatches.length} area matches`}</small>
      </div>
      <div class="prf-spotlight-items">
        ${smartMatches.slice(0, 6).map(m => {
          const pWa = makeWaUrl(m.provider.contact?.whatsapp || m.provider.contact?.phone || '', `হাই ${m.provider.displayName || ''}, ${m.area} এলাকায় থাকা টিউশনটি নিয়ে কথা বলতে চাই।`);
          return `<div class="prf-spot-row">
            <div class="prf-spot-row-main">
              <b>${esc(m.provider.displayName || 'Provider')} ↔ ${esc(m.seeker.displayName || 'Seeker')}</b>
              <span>${esc(m.area)} · Exact Area Match</span>
            </div>
            ${pWa ? `<a class="prf-wa-link" href="${esc(pWa)}" target="_blank" rel="noopener">Connect WhatsApp</a>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>` : ''}
    <section class="prf-hd-sec">
      <div class="prf-hd-sec-head">
        <h4>${isBn ? 'যাদের কাছে অতিরিক্ত টিউশন আছে (সরাসরি যোগাযোগ করুন)' : 'Extra Tuition Available (Contact Directly)'}</h4>
        <span class="prf-hd-sec-meta">${isBn ? `${bnNum(extraTuition.length)} জন` : `${extraTuition.length} available`}</span>
      </div>
      ${renderTuitionRows(extraTuition, 'available')}
    </section>
    <section class="prf-hd-sec">
      <div class="prf-hd-sec-head">
        <h4>${isBn ? 'টিউশন করতে আগ্রহী শিক্ষার্থী' : 'Interested in Taking Tuition'}</h4>
        <span class="prf-hd-sec-meta">${isBn ? `${bnNum(interestedTuition.length)} জন আগ্রহী` : `${interestedTuition.length} interested`}</span>
      </div>
      ${renderTuitionRows(interestedTuition, 'interested')}
    </section>
    <section class="prf-hd-sec">
      <div class="prf-hd-sec-head">
        <h4>${isBn ? 'বর্তমানে টিউশন করাচ্ছেন' : 'Currently Teaching'}</h4>
        <span class="prf-hd-sec-meta">${isBn ? `${bnNum(teachingNow.length)} জন` : `${teachingNow.length} teaching`}</span>
      </div>
      ${renderTuitionRows(teachingNow, 'teaching')}
    </section>`;
  }

  function renderResidenceSection(list, isBn) {
    const areaGroups = buildGroups(list, p => {
      const area = resolveVal(p.residence, 'sylhetArea', 'sylhetAreaCustom');
      if (!area) return [];
      const resType = p.residence?.residenceType || '';
      const place = p.residence?.hallOrMessName || resType;
      return [{ label: area, sub: place }];
    });
    const resTypeGroups = buildGroups(list, p => {
      const rType = p.residence?.residenceType;
      if (!rType) return [];
      const hallName = p.residence?.hallOrMessName || resolveVal(p.residence, 'sylhetArea', 'sylhetAreaCustom');
      return [{ label: rType, sub: hallName }];
    });
    return `${renderGroupSection(
      isBn ? 'সিলেটের এলাকা অনুযায়ী অবস্থান (কে কোথায় কতজন থাকেন)' : 'Sylhet Local Area Breakdown (Students Per Area)',
      isBn ? `${bnNum(areaGroups.length)}টি এলাকায় শিক্ষার্থী` : `${areaGroups.length} Sylhet areas`,
      areaGroups,
      isBn
    )}
    ${renderGroupSection(
      isBn ? 'আবাসনের ধরন (হল / মেস / বাসা — নামসহ তালিকা)' : 'Residence Type Breakdown (Hall / Mess / Own House)',
      isBn ? `${bnNum(resTypeGroups.length)} ধরনের আবাসন` : `${resTypeGroups.length} residence categories`,
      resTypeGroups,
      isBn
    )}`;
  }

  function renderCommuteSection(list, isBn) {
    const commuteGroups = buildGroups(list, p => {
      const cm = p.residence?.campusCommute;
      if (!cm) return [];
      const area = resolveVal(p.residence, 'sylhetArea', 'sylhetAreaCustom');
      return [{ label: cm, sub: area }];
    });
    const busGroups = buildGroups(list, p => {
      const buses = Array.isArray(p.residence?.commonBuses) ? p.residence.commonBuses : [];
      const home = p.residence?.homeDistrict || '';
      return buses.map(b => ({ label: b, sub: home }));
    });
    return `${renderTravelBuddySpotlight(list, isBn)}
    ${renderGroupSection(
      isBn ? 'ক্যাম্পাসে যাতায়াতের মাধ্যম (হেঁটে / বাস / সিএনজি / বাইসাইকেল)' : 'Campus Commute Methods (Walking / SUST Bus / CNG / Bicycle)',
      isBn ? `${bnNum(commuteGroups.reduce((a, g) => a + g.members.length, 0))} জন` : `${commuteGroups.reduce((a, g) => a + g.members.length, 0)} commuters listed`,
      commuteGroups,
      isBn
    )}
    ${renderGroupSection(
      isBn ? 'আন্তঃজেলা বাস সার্ভিস তালিকা (কে কোন বাসে বাড়ি যান)' : 'Inter-District Bus Services Used (Travel Buddies)',
      isBn ? `${bnNum(busGroups.length)}টি বাস/ট্রেন রুট` : `${busGroups.length} bus/train services`,
      busGroups,
      isBn
    )}`;
  }

  function renderCampusSection(list, isBn) {
    const versionGroups = buildGroups(list, p => {
      const out = [];
      const sv = p.education?.schoolVersion;
      const cv = p.education?.collegeVersion;
      if (sv && cv && sv !== cv) {
        out.push({ label: `${sv} (School)`, sub: p.education?.highSchool || '' });
        out.push({ label: `${cv} (College)`, sub: p.education?.collegeName || '' });
      } else if (sv || cv) {
        out.push({ label: sv || cv, sub: p.education?.collegeName || p.education?.highSchool || '' });
      }
      return out;
    });

    const altRows = list.filter(p => resolveVal(p.education, 'altUniversity', 'altUniversityCustom') || resolveVal(p.education, 'altSubject', 'altSubjectCustom'));
    const helpGroups = buildGroups(list, p => {
      const arr = Array.isArray(p.academics?.helpAreas) ? p.academics.helpAreas : [];
      const reg = getRegNo(p);
      return arr.map(h => ({ label: h, sub: reg }));
    });
    const helpStudents = list.filter(p => Array.isArray(p.academics?.helpAreas) && p.academics.helpAreas.length);
    const clubGroups = buildGroups(list, p => {
      const arr = Array.isArray(p.biotech?.sustClubs) ? p.biotech.sustClubs : [];
      const reg = getRegNo(p);
      return arr.map(c => ({ label: c, sub: reg }));
    });
    const volGroups = buildGroups(list, p => {
      const ev = p.emergencyVolunteer || p.biotech?.emergencyVolunteer;
      if (!ev) return [];
      const reg = getRegNo(p);
      const ph = p.contact?.phone || '';
      return [{ label: ev, sub: [reg, ph].filter(Boolean).join(' · ') }];
    });

    return `${renderGroupSection(
      isBn ? 'স্কুল ও কলেজের মাধ্যম (বাংলা ভার্সন / ইংরেজি ভার্সন)' : 'Academic Medium Breakdown (Bangla vs English Version)',
      isBn ? `${bnNum(versionGroups.length)}টি মাধ্যম` : `${versionGroups.length} study mediums`,
      versionGroups,
      isBn
    )}
    <section class="prf-hd-sec">
      <div class="prf-hd-sec-head">
        <h4>${isBn ? 'GEB-তে না পড়লে বিকল্প বিশ্ববিদ্যালয় ও বিষয় (সবসময় পাবলিক)' : 'If Not GEB — Alternate BD University & Subject (Always Public)'}</h4>
        <span class="prf-hd-sec-meta">${isBn ? `${bnNum(altRows.length)} জন শিক্ষার্থী` : `${altRows.length} responses`}</span>
      </div>
      ${!altRows.length
        ? `<div class="count">${isBn ? 'এখনো কোনো বিকল্প বিশ্ববিদ্যালয় যুক্ত করা হয়নি' : 'No alternate university entries yet'}</div>`
        : `<div class="prf-table-wrap"><table class="prf-table">
            <thead><tr>
              <th>#</th>
              <th>${isBn ? 'শিক্ষার্থী ও রেজি' : 'Student & Reg'}</th>
              <th>${isBn ? 'পছন্দের বিশ্ববিদ্যালয়' : 'Alternate University'}</th>
              <th>${isBn ? 'পছন্দের বিষয়' : 'Preferred Subject'}</th>
            </tr></thead>
            <tbody>
              ${altRows.map((p, i) => `<tr>
                <td class="prf-mono">${String(i + 1).padStart(2, '0')}</td>
                <td><button type="button" class="prf-tbl-link" data-view-profile="${esc(p.uid)}">${esc(p.displayName || 'Student')}</button>${getRegNo(p) ? `<span class="prf-rel-sub prf-mono">${esc(getRegNo(p))}</span>` : ''}</td>
                <td><b>${esc(resolveVal(p.education, 'altUniversity', 'altUniversityCustom') || '—')}</b></td>
                <td>${esc(resolveVal(p.education, 'altSubject', 'altSubjectCustom') || '—')}</td>
              </tr>`).join('')}
            </tbody>
          </table></div>`}
    </section>
    ${renderGroupSection(
      isBn ? 'নিঃসংকোচে সাহায্যের ক্ষেত্রসমূহ' : 'Areas People Can Ask Help Without Hesitation (Topic Index)',
      isBn ? `${bnNum(helpGroups.length)}টি বিষয়` : `${helpGroups.length} help topics`,
      helpGroups,
      isBn
    )}
    ${helpStudents.length ? `<section class="prf-hd-sec">
      <div class="prf-hd-sec-head">
        <h4>${isBn ? 'শিক্ষার্থী অনুযায়ী সাহায্যের তালিকা (সরাসরি WhatsApp পিংসহ)' : 'Help Directory by Student (with 1-Tap Study Ping)'}</h4>
        <span class="prf-hd-sec-meta">${isBn ? `${bnNum(helpStudents.length)} জন` : `${helpStudents.length} helpers`}</span>
      </div>
      <div class="prf-table-wrap"><table class="prf-table">
        <thead><tr><th>#</th><th>${isBn ? 'নাম ও রেজি' : 'Student & Reg'}</th><th>${isBn ? 'যেসব বিষয়ে সাহায্য করতে পারবেন' : 'Help Areas'}</th><th>${isBn ? 'সাহায্য চান' : 'Ask Help'}</th></tr></thead>
        <tbody>
          ${helpStudents.map((p, i) => {
            const areas = p.academics?.helpAreas || [];
            const wa = makeWaUrl(p.contact?.whatsapp || p.contact?.phone || '', `হাই ${p.displayName || ''}, GENESIS 22 (GEB 25-26) থেকে বলছি—${areas[0] || 'পড়াশোনার'} ব্যাপারে একটু সাহায্য প্রয়োজন ছিল।`);
            return `<tr>
              <td class="prf-mono">${String(i + 1).padStart(2, '0')}</td>
              <td><button type="button" class="prf-tbl-link" data-view-profile="${esc(p.uid)}">${esc(p.displayName || 'Student')}</button>${getRegNo(p) ? `<span class="prf-rel-sub prf-mono">${esc(getRegNo(p))}</span>` : ''}</td>
              <td>${esc(areas.join(' · '))}</td>
              <td>${wa ? `<a class="prf-wa-link" href="${esc(wa)}" target="_blank" rel="noopener">WhatsApp</a>` : '<button type="button" class="prf-tbl-link" data-view-profile="' + esc(p.uid) + '">Profile</button>'}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table></div>
    </section>` : ''}
    ${renderGroupSection(
      isBn ? 'SUST ক্লাব মেম্বার ডিরেক্টরি (কে কোন ক্লাবে যুক্ত)' : 'SUST Clubs Joined (Members Per Club)',
      isBn ? `${bnNum(clubGroups.length)}টি ক্লাব` : `${clubGroups.length} active clubs`,
      clubGroups,
      isBn
    )}
    ${renderGroupSection(
      isBn ? 'জরুরি ভলান্টিয়ার তালিকা' : 'Emergency Volunteer Response (Available Students & Reg)',
      isBn ? `${bnNum(volGroups.reduce((a, g) => a + g.members.length, 0))} জন স্বেচ্ছাসেবক` : `${volGroups.reduce((a, g) => a + g.members.length, 0)} volunteers`,
      volGroups,
      isBn
    )}`;
  }

  function renderBiotechAndSportsSection(list, isBn) {
    const bacGroups = buildGroups(list, p => {
      const v = resolveVal(p.biotech, 'favBacteria', 'favBacteriaCustom');
      return v ? [{ label: v, sub: getRegNo(p) }] : [];
    });
    const virGroups = buildGroups(list, p => {
      const v = resolveVal(p.biotech, 'favVirus', 'favVirusCustom');
      return v ? [{ label: v, sub: getRegNo(p) }] : [];
    });
    const funGroups = buildGroups(list, p => {
      const v = resolveVal(p.biotech, 'favFungus', 'favFungusCustom');
      return v ? [{ label: v, sub: getRegNo(p) }] : [];
    });
    const hangGroups = buildGroups(list, p => {
      const v = resolveVal(p.biotech, 'favHangout', 'favHangoutCustom');
      return v ? [{ label: v, sub: getRegNo(p) }] : [];
    });

    const cricketGroups = buildGroups(list, p => {
      const sp = p.sports || {};
      if (sp.interestedInSports === 'Supporter') return [{ label: 'Supporter / Cheer Squad', sub: getRegNo(p) }];
      const role = sp.cricketRole;
      if (!role) return [];
      const details = [];
      if (sp.cricketBattingPos && (role === 'Batter' || role === 'All-Rounder' || role === 'Wicket Keeper')) details.push(sp.cricketBattingPos);
      if (role === 'Batter' && sp.partTimeBowler === 'Yes') details.push('PT: ' + (sp.partTimeBowlingStyle || 'Bowler'));
      if (role === 'Bowler' || role === 'All-Rounder') {
        const bt = [sp.cricketBowlingArm, sp.cricketBowlerType].filter(Boolean).join(' ');
        if (bt) details.push(bt);
      }
      return [{ label: `Cricket · ${role}`, sub: details.join(' · ') || getRegNo(p) }];
    });

    const footballGroups = buildGroups(list, p => {
      const sp = p.sports || {};
      if (sp.interestedInSports === 'Supporter') return [];
      const pos = sp.footballPosition;
      return pos ? [{ label: `Football · ${pos}`, sub: getRegNo(p) }] : [];
    });

    return `${renderGroupSection(
      isBn ? 'প্রিয় ব্যাকটেরিয়া পরিসংখ্যান ও তালিকা (সবসময় পাবলিক)' : 'Favourite Bacteria Leaderboard (Always Public)',
      isBn ? `${bnNum(bacGroups.length)}টি প্রজাতি` : `${bacGroups.length} bacteria chosen`,
      bacGroups,
      isBn
    )}
    ${renderGroupSection(
      isBn ? 'প্রিয় ভাইরাস পরিসংখ্যান ও তালিকা (সবসময় পাবলিক)' : 'Favourite Virus Leaderboard (Always Public)',
      isBn ? `${bnNum(virGroups.length)}টি ভাইরাস` : `${virGroups.length} viruses chosen`,
      virGroups,
      isBn
    )}
    ${renderGroupSection(
      isBn ? 'প্রিয় ছত্রাক পরিসংখ্যান ও তালিকা (সবসময় পাবলিক)' : 'Favourite Fungus Leaderboard (Always Public)',
      isBn ? `${bnNum(funGroups.length)}টি ছত্রাক` : `${funGroups.length} fungi chosen`,
      funGroups,
      isBn
    )}
    ${renderGroupSection(
      isBn ? 'ক্যাম্পাসের প্রিয় আড্ডাখানা তালিকা (সবসময় পাবলিক)' : 'Favourite SUST Hangouts (Vote Counts & Students)',
      isBn ? `${bnNum(hangGroups.length)}টি স্পট` : `${hangGroups.length} campus spots`,
      hangGroups,
      isBn
    )}
    ${renderGroupSection(
      isBn ? 'ব্যাচ ক্রিকেট স্কোয়াড ও পজিশন (সবসময় পাবলিক)' : 'Batch Cricket Roster by Role & Style (Always Public)',
      isBn ? `${bnNum(cricketGroups.reduce((a, g) => a + g.members.length, 0))} জন খেলোয়াড়` : `${cricketGroups.reduce((a, g) => a + g.members.length, 0)} players`,
      cricketGroups,
      isBn
    )}
    ${renderGroupSection(
      isBn ? 'ব্যাচ ফুটবল স্কোয়াড ও পজিশন (সবসময় পাবলিক)' : 'Batch Football Roster by Position (Always Public)',
      isBn ? `${bnNum(footballGroups.reduce((a, g) => a + g.members.length, 0))} জন খেলোয়াড়` : `${footballGroups.reduce((a, g) => a + g.members.length, 0)} players`,
      footballGroups,
      isBn
    )}`;
  }

  function renderRadarBarCard(title, subtitle, items, isBn, interactiveMode) {
    const max = items.length ? Math.max(...items.map(x => x.count), 1) : 1;
    return `<article class="prf-radar-card">
      <h5><span>${esc(title)}</span><small>${esc(subtitle)}</small></h5>
      ${!items.length
        ? `<div class="count">${isBn ? 'পর্যাপ্ত তথ্য এখনো যুক্ত হয়নি' : 'Not enough data yet'}</div>`
        : `<div class="prf-radar-bars">
            ${items.slice(0, 8).map(it => `<div class="prf-bar-row">
              <div class="prf-bar-meta">
                ${interactiveMode === 'area'
                  ? `<button type="button" class="prf-tbl-link" data-radar-area="${esc(it.label)}">${esc(it.label)}</button>`
                  : interactiveMode === 'blood'
                    ? `<button type="button" class="prf-tbl-link" data-radar-blood="${esc(it.label)}">${esc(it.label)}</button>`
                    : `<b>${esc(it.label)}</b>`}
                <span>${isBn ? `${bnNum(it.count)} জন` : `${it.count}`}</span>
              </div>
              <div class="prf-bar-track"><div class="prf-bar-fill" style="width:${Math.round((it.count / max) * 100)}%"></div></div>
            </div>`).join('')}
          </div>`}
    </article>`;
  }

  function renderAnalyticsSection(list, isBn) {
    const countMap = fn => {
      const m = new Map();
      list.forEach(p => {
        const vals = fn(p);
        vals.forEach(v => {
          const k = String(v || '').trim();
          if (k) m.set(k, (m.get(k) || 0) + 1);
        });
      });
      return Array.from(m.entries())
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
    };

    const areas = countMap(p => {
      const a = resolveVal(p.residence, 'sylhetArea', 'sylhetAreaCustom');
      return a ? [a] : [];
    });
    const bloods = countMap(p => {
      const b = p.bloodGroup || p.identity?.bloodGroup;
      return b ? [b] : [];
    });
    const resTypes = countMap(p => (p.residence?.residenceType ? [p.residence.residenceType] : []));
    const mediums = countMap(p => {
      const m = p.education?.collegeVersion || p.education?.schoolVersion;
      return m ? [m] : [];
    });
    const districts = countMap(p => (p.residence?.homeDistrict ? [p.residence.homeDistrict] : []));
    const clubs = countMap(p => (Array.isArray(p.biotech?.sustClubs) ? p.biotech.sustClubs : []));
    const microbes = countMap(p => {
      const v = resolveVal(p.biotech, 'favBacteria', 'favBacteriaCustom');
      return v ? [v] : [];
    });
    const hangouts = countMap(p => {
      const v = resolveVal(p.biotech, 'favHangout', 'favHangoutCustom');
      return v ? [v] : [];
    });
    const helpTopics = countMap(p => (Array.isArray(p.academics?.helpAreas) ? p.academics.helpAreas : []));
    const commutes = countMap(p => (p.residence?.campusCommute ? [p.residence.campusCommute] : []));

    return `<section class="prf-hd-sec">
      <div class="prf-hd-sec-head">
        <h4>${isBn ? 'সিলেট জরুরি রাডার ও ব্যাচ ইনফোগ্রাফিক্স (Batch Wrapped)' : 'Sylhet Emergency Radar & Batch Analytics'}</h4>
        <span class="prf-hd-sec-meta">${isBn ? 'এলাকা বা রক্তের গ্রুপ বারে ক্লিক করলেই সরাসরি ফিল্টার হবে' : 'Tap any Sylhet area or blood group bar to filter immediately'}</span>
      </div>
      <div class="prf-analytics-grid">
        ${renderRadarBarCard(isBn ? 'সিলেট এলাকা রাডার (জরুরি ঘনত্ব)' : 'Sylhet Emergency Area Radar', `${areas.length} areas`, areas, isBn, 'area')}
        ${renderRadarBarCard(isBn ? 'রক্তের গ্রুপ বণ্টন (ক্লিকযোগ্য)' : 'Blood Group Supply (Tap to Filter)', `${bloods.reduce((a, b) => a + b.count, 0)} donors`, bloods, isBn, 'blood')}
        ${renderRadarBarCard(isBn ? 'আবাসন ও যাতায়াত মাধ্যম' : 'Residence & Commute Modes', `${resTypes.reduce((a, b) => a + b.count, 0)} stay`, [...resTypes, ...commutes], isBn, '')}
        ${renderRadarBarCard(isBn ? 'বাংলা বনাম ইংরেজি ভার্সন' : 'Academic Medium Split', `${mediums.reduce((a, b) => a + b.count, 0)} students`, mediums, isBn, '')}
        ${renderRadarBarCard(isBn ? '৬৪ জেলার শীর্ষ জেলাসমূহ' : 'Top Home Districts', `${districts.length} districts`, districts, isBn, '')}
        ${renderRadarBarCard(isBn ? 'সহায়তা ক্ষেত্র, SUST ক্লাব ও আড্ডা' : 'Peer Help, Clubs & Hangouts', `${clubs.length} clubs`, [...helpTopics.slice(0, 3), ...clubs.slice(0, 3), ...microbes.slice(0, 1), ...hangouts.slice(0, 1)], isBn, '')}
      </div>
    </section>`;
  }

  function renderSquadsAndJerseySection(list, isBn) {
    const activePlayers = list.filter(p => p.sports?.interestedInSports !== 'Supporter');
    const cricketUsed = new Set();
    const pickCricket = (predicate, limitCount, slotLabel) => {
      const picked = [];
      for (const p of activePlayers) {
        if (picked.length >= limitCount) break;
        if (cricketUsed.has(p.uid)) continue;
        if (predicate(p.sports || {})) {
          cricketUsed.add(p.uid);
          picked.push({ slot: slotLabel, p });
        }
      }
      return picked;
    };

    const cricketXI = [
      ...pickCricket(sp => sp.cricketBattingPos === 'Opener' && (sp.cricketRole === 'Batter' || sp.cricketRole === 'All-Rounder'), 2, 'Opener'),
      ...pickCricket(sp => sp.cricketRole === 'Wicket Keeper', 1, 'Wicket Keeper (WK)'),
      ...pickCricket(sp => sp.cricketRole === 'Batter', 3, 'Specialist Batter'),
      ...pickCricket(sp => sp.cricketRole === 'All-Rounder', 2, 'All-Rounder'),
      ...pickCricket(sp => sp.cricketRole === 'Bowler', 3, 'Strike Bowler'),
      ...pickCricket(sp => Boolean(sp.cricketRole) && sp.cricketRole !== 'Water Boy & Cheer Squad', Math.max(0, 11 - cricketUsed.size), 'Squad Flex')
    ].slice(0, 11);

    const footballUsed = new Set();
    const pickFoot = (predicate, limitCount, slotLabel) => {
      const picked = [];
      for (const p of activePlayers) {
        if (picked.length >= limitCount) break;
        if (footballUsed.has(p.uid)) continue;
        if (predicate(p.sports || {})) {
          footballUsed.add(p.uid);
          picked.push({ slot: slotLabel, p });
        }
      }
      return picked;
    };

    const footballXI = [
      ...pickFoot(sp => sp.footballPosition === 'Goalkeeper', 1, 'Goalkeeper (GK)'),
      ...pickFoot(sp => /Defender|Full Back/i.test(sp.footballPosition || ''), 4, 'Defender'),
      ...pickFoot(sp => /Midfielder/i.test(sp.footballPosition || ''), 3, 'Midfielder'),
      ...pickFoot(sp => /Forward|Striker|Winger/i.test(sp.footballPosition || ''), 3, 'Forward / Winger'),
      ...pickFoot(sp => Boolean(sp.footballPosition) && sp.footballPosition !== 'Supporter', Math.max(0, 11 - footballUsed.size), 'Utility Player')
    ].slice(0, 11);

    const jerseyRows = list.filter(p => p.biotech?.tshirtSize || p.biotech?.interestedInJersey || p.biotech?.jerseyNumber);
    const sizeCounts = new Map();
    jerseyRows.forEach(p => {
      const sz = String(p.biotech?.tshirtSize || '').trim();
      if (sz && p.biotech?.interestedInJersey !== 'No') {
        sizeCounts.set(sz, (sizeCounts.get(sz) || 0) + 1);
      }
    });
    const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
    const orderedSizes = Array.from(sizeCounts.entries()).sort((a, b) => {
      const ia = sizeOrder.indexOf(a[0]);
      const ib = sizeOrder.indexOf(b[0]);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    return `<section class="prf-hd-sec">
      <div class="prf-hd-sec-head">
        <h4>${isBn ? 'ব্যাচ ক্রিকেট ও ফুটবল অটো Playing XI' : 'Batch Cricket & Football Auto-Drafted Playing XI'}</h4>
        <button type="button" class="btn pri sm" id="dirExportJerseyCsv">${isBn ? 'জার্সি অর্ডার CSV ডাউনলোড' : 'Export Jersey Sheet (CSV)'}</button>
      </div>
      <div class="prf-squad-grid">
        <article class="prf-xi-card">
          <div class="prf-grp-hd">
            <b>${isBn ? 'ক্রিকেট Playing XI (স্বয়ংক্রিয় স্কোয়াড)' : 'Cricket Playing XI (Balanced Auto-Draft)'}</b>
            <span class="prf-grp-cnt">${isBn ? `${bnNum(cricketXI.length)}/১১` : `${cricketXI.length}/11`}</span>
          </div>
          ${!cricketXI.length
            ? `<div class="count">${isBn ? 'ক্রিকেট রোল যুক্ত প্রোফাইল নেই' : 'No cricket player profiles yet'}</div>`
            : `<div class="prf-xi-list">
                ${cricketXI.map((x, idx) => `<div class="prf-xi-slot">
                  <button type="button" class="prf-tbl-link" data-view-profile="${esc(x.p.uid)}">${String(idx + 1).padStart(2, '0')}. ${esc(x.p.displayName || 'Player')}</button>
                  <small>${esc(x.slot)}</small>
                </div>`).join('')}
              </div>`}
        </article>
        <article class="prf-xi-card">
          <div class="prf-grp-hd">
            <b>${isBn ? 'ফুটবল Playing XI (স্বয়ংক্রিয় স্কোয়াড)' : 'Football Playing XI (4-3-3 Auto-Draft)'}</b>
            <span class="prf-grp-cnt">${isBn ? `${bnNum(footballXI.length)}/১১` : `${footballXI.length}/11`}</span>
          </div>
          ${!footballXI.length
            ? `<div class="count">${isBn ? 'ফুটবল পজিশন যুক্ত প্রোফাইল নেই' : 'No football player profiles yet'}</div>`
            : `<div class="prf-xi-list">
                ${footballXI.map((x, idx) => `<div class="prf-xi-slot">
                  <button type="button" class="prf-tbl-link" data-view-profile="${esc(x.p.uid)}">${String(idx + 1).padStart(2, '0')}. ${esc(x.p.displayName || 'Player')}</button>
                  <small>${esc(x.slot)}</small>
                </div>`).join('')}
              </div>`}
        </article>
      </div>
      ${orderedSizes.length ? `<div class="prf-size-tally" aria-label="Jersey Size Summary">
        ${orderedSizes.map(([sz, cnt]) => `<span class="prf-size-box">${esc(sz)} <b>${isBn ? bnNum(cnt) : cnt}</b></span>`).join('')}
      </div>` : ''}
      ${jerseyRows.length ? `<div class="prf-table-wrap"><table class="prf-table">
        <thead><tr>
          <th>#</th>
          <th>${isBn ? 'শিক্ষার্থী ও রেজি' : 'Student & Reg'}</th>
          <th>${isBn ? 'জার্সি আগ্রহ' : 'Interested'}</th>
          <th>${isBn ? 'সাইজ' : 'Size'}</th>
          <th>${isBn ? 'পিছনের নাম ও নম্বর' : 'Back Name & No'}</th>
        </tr></thead>
        <tbody>
          ${jerseyRows.map((p, i) => `<tr>
            <td class="prf-mono">${String(i + 1).padStart(2, '0')}</td>
            <td><button type="button" class="prf-tbl-link" data-view-profile="${esc(p.uid)}">${esc(p.displayName || 'Student')}</button>${getRegNo(p) ? `<span class="prf-rel-sub prf-mono">${esc(getRegNo(p))}</span>` : ''}</td>
            <td>${esc(p.biotech?.interestedInJersey || '—')}</td>
            <td class="prf-mono"><b>${esc(p.biotech?.tshirtSize || '—')}</b></td>
            <td class="prf-mono">${esc([p.biotech?.jerseyName, p.biotech?.jerseyNumber ? '#' + p.biotech.jerseyNumber : ''].filter(Boolean).join(' · ') || '—')}</td>
          </tr>`).join('')}
        </tbody>
      </table></div>` : ''}
    </section>`;
  }

  function exportJerseyCsv(list) {
    const headers = ['Serial', 'Name', 'Reg No', 'Interested in Jersey', 'T-Shirt Size', 'Jersey Back Name', 'Jersey Number', 'Phone'];
    const csvCell = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const rows = sortStudentsSerial(list).map((p, idx) => [
      idx + 1,
      p.displayName || '',
      getRegNo(p),
      p.biotech?.interestedInJersey || '',
      p.biotech?.tshirtSize || '',
      p.biotech?.jerseyName || '',
      p.biotech?.jerseyNumber || '',
      p.contact?.phone || ''
    ].map(csvCell).join(','));
    const csv = '\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\n');
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'GENESIS22-Batch-Jersey-Sheet.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(getLang() === 'bn' ? 'জার্সি CSV শিট ডাউনলোড হয়েছে' : 'Jersey CSV exported');
    } catch (err) {
      console.error(err);
    }
  }

  function sortDirectoryList(list) {
    if (dirSort === 'name') {
      return list.slice().sort((a, b) => String(a.displayName || '').localeCompare(String(b.displayName || '')));
    }
    if (dirSort === 'blood_ready') {
      return list.slice().sort((a, b) => {
        const ra = getBloodReadiness(a, false);
        const rb = getBloodReadiness(b, false);
        const diff = (rb?.ready ? 1 : 0) - (ra?.ready ? 1 : 0);
        if (diff !== 0) return diff;
        return String(a.displayName || '').localeCompare(String(b.displayName || ''));
      });
    }
    return sortStudentsSerial(list);
  }

  function copyBloodSosList(list, isBn) {
    const donors = list.filter(p => {
      const bg = p.bloodGroup || p.identity?.bloodGroup;
      if (!bg) return false;
      const r = getBloodReadiness(p, isBn);
      return !dirFilter.readyBloodOnly ? (r ? r.ready : true) : Boolean(r && r.ready);
    });
    if (!donors.length) {
      toast(isBn ? 'কপি করার মতো প্রস্তুত রক্তদাতা পাওয়া যায়নি' : 'No ready blood donors match right now');
      return;
    }
    const header = dirFilter.blood
      ? `GENESIS 22 (GEB, SUST) · Ready ${dirFilter.blood} Blood Donors (${donors.length})`
      : `GENESIS 22 (GEB, SUST) · Ready Blood Donors (${donors.length})`;
    const lines = donors.map((p, i) => {
      const bg = p.bloodGroup || p.identity?.bloodGroup || '';
      const area = resolveVal(p.residence, 'sylhetArea', 'sylhetAreaCustom') || 'Sylhet';
      const hosp = resolveVal(p.identity, 'nearestHospital', 'nearestHospitalCustom');
      const ph = p.contact?.phone || p.contact?.whatsapp || 'Contact in app';
      return `${i + 1}. ${p.displayName || 'Student'} (${bg}) — ${area}${hosp ? ' · ' + hosp.split('(')[0].trim() : ''} · ${ph}`;
    });
    const text = `${header}\n${lines.join('\n')}`;
    const doneToast = () => toast(isBn ? `${bnNum(donors.length)} জন রক্তদাতার SOS তালিকা কপি হয়েছে` : `Copied ${donors.length} ready donors for SOS`);
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      void navigator.clipboard.writeText(text).then(doneToast).catch(doneToast);
    } else {
      window.__gebLastBloodSosCopy = text;
      doneToast();
    }
  }

  function renderStudentCardsGrid(list, isBn) {
    return `<div class="prf-dir-grid">
      ${list.map(p => {
        const area = resolveVal(p.residence, 'sylhetArea', 'sylhetAreaCustom');
        const resType = p.residence?.residenceType || '';
        const homeDist = p.residence?.homeDistrict || '';
        const commute = p.residence?.campusCommute || '';
        const bday = getBirthdayDisplay(p);
        const phone = p.contact?.phone || '';
        const waPhone = p.contact?.whatsapp || phone;
        const emg = p.contact?.emergencyContact || '';
        const reg = getRegNo(p);
        const verified = isSustVerified(p);
        const bg = p.bloodGroup || p.identity?.bloodGroup || '';
        const bReady = getBloodReadiness(p, isBn);
        const waUrl = makeWaUrl(waPhone, `হাই ${p.displayName || ''}, GENESIS 22 (GEB 25-26), SUST থেকে বলছি।`);
        const courses = Array.isArray(p.academics?.strongCourses) ? p.academics.strongCourses.slice(0, 2).join(', ') : '';
        const clubs = Array.isArray(p.biotech?.sustClubs) ? p.biotech.sustClubs.slice(0, 2).join(', ') : '';
        const helps = Array.isArray(p.academics?.helpAreas) ? p.academics.helpAreas.slice(0, 2).join(', ') : '';
        const canVcf = Boolean(phone || waPhone || emg);
        const inlineLine = [
          clubs ? `${isBn ? 'ক্লাব' : 'Clubs'}: ${clubs}` : '',
          helps ? `${isBn ? 'সহায়তা' : 'Helps'}: ${helps}` : (courses ? `${isBn ? 'কোর্স' : 'Strong'}: ${courses}` : '')
        ].filter(Boolean).join(' · ');

        const cardAvatar = safeImgUrl(p.photoURL);
        return `<article class="prf-card">
          <div class="prf-card-hd">
            ${cardAvatar ? `<img src="${esc(cardAvatar)}" width="50" height="50" alt="" referrerpolicy="no-referrer">` : `<span class="prf-av-ch" style="width:50px;height:50px;font-size:18px">${esc((p.displayName || 'G').slice(0, 1).toUpperCase())}</span>`}
            <div class="prf-card-title">
              <b>${esc(p.displayName || 'Student')}${p.nickname ? ` (${esc(p.nickname)})` : ''}${verified ? `<span class="prf-verified" title="Verified SUST Student Email">${VERIFIED_SVG} Verified SUSTian</span>` : ''}</b>
              <small class="prf-mono">${esc([reg, p.batchRole].filter(Boolean).join(' · ') || 'GENESIS 22')}</small>
            </div>
            ${bg ? `<div class="prf-blood-mono" title="${esc(bReady ? bReady.statusText : bg)}">
              <strong>${esc(bg)}</strong>
              ${bReady ? `<small class="${bReady.ready ? 'prf-state-ready' : 'prf-state-cool'}">${esc(bReady.ready ? (isBn ? 'প্রস্তুত' : 'Ready') : (bReady.daysLeft < 999 ? `${bReady.daysLeft}d` : 'Off'))}</small>` : ''}
            </div>` : ''}
          </div>
          <div class="prf-card-facts">
            <div><span>${isBn ? 'সিলেট আবাসন' : 'Sylhet Stay'}</span><strong>${esc([area, resType].filter(Boolean).join(' · ') || 'Sylhet')}</strong></div>
            <div><span>${isBn ? 'জেলা ও যাতায়াত' : 'Home & Commute'}</span><strong>${esc([homeDist, commute].filter(Boolean).join(' · ') || '—')}</strong></div>
            <div><span>${isBn ? 'ফোন / জরুরি' : 'Phone / Emergency'}</span><strong>${phone ? `<a href="tel:${esc(phone)}">${esc(phone)}</a>` : (emg ? `<a href="tel:${esc(emg)}">SOS: ${esc(emg)}</a>` : '—')}</strong></div>
            <div><span>${p.tuitionStatus ? (isBn ? 'টিউশন' : 'Tuition') : (bday.label ? (isBn ? 'জন্মদিন' : 'Birthday') : (isBn ? 'প্রস্তুতি' : 'Blood Status'))}</span><strong class="${!p.tuitionStatus && !bday.label && bReady ? (bReady.ready ? 'prf-state-ready' : 'prf-state-cool') : ''}">${esc(p.tuitionStatus || bday.label || bReady?.statusText || '—')}</strong></div>
          </div>
          ${bReady || inlineLine ? `<div class="prf-card-inline">
            ${bg && bReady ? `<span class="${bReady.ready ? 'prf-state-ready' : 'prf-state-cool'}">${esc(bReady.statusText)}</span>${bday.label || inlineLine ? ' · ' : ''}` : ''}
            ${bday.label ? `<span class="prf-mono">${esc(bday.label)}</span>${inlineLine ? ' · ' : ''}` : ''}
            ${inlineLine ? esc(inlineLine) : ''}
          </div>` : ''}
          <div class="prf-card-ft">
            <div class="prf-card-actions">
              ${phone ? `<a class="btn ghost sm" href="tel:${esc(phone)}">${isBn ? 'কল' : 'Call'}</a>` : ''}
              ${waUrl ? `<a class="btn ghost sm" href="${esc(waUrl)}" target="_blank" rel="noopener">WA</a>` : ''}
              ${canVcf ? `<button type="button" class="btn ghost sm" data-vcf-uid="${esc(p.uid)}">.vcf</button>` : ''}
            </div>
            <button type="button" class="btn pri sm" data-view-profile="${esc(p.uid)}">${isBn ? 'পূর্ণ প্রোফাইল' : 'Full Profile'}</button>
          </div>
        </article>`;
      }).join('')}
    </div>`;
  }

  function renderMyNetworkMatchBar(isBn) {
    const u = getAuthUser();
    const myArea = resolveVal(profile.residence, 'sylhetArea', 'sylhetAreaCustom');
    const myDist = String(profile.residence?.homeDistrict || '').trim();
    const myBlood = String(profile.identity?.bloodGroup || '').trim();
    const myBuses = Array.isArray(profile.residence?.commonBuses) ? profile.residence.commonBuses : [];
    const peers = dirList.filter(p => !u || p.uid !== u.uid);

    const areaMatches = myArea ? peers.filter(p => resolveVal(p.residence, 'sylhetArea', 'sylhetAreaCustom') === myArea).length : 0;
    const distMatches = myDist ? peers.filter(p => String(p.residence?.homeDistrict || '').trim() === myDist).length : 0;
    const bloodMatches = myBlood ? peers.filter(p => (p.bloodGroup || p.identity?.bloodGroup) === myBlood).length : 0;
    const busMatches = myBuses.length ? peers.filter(p => Array.isArray(p.residence?.commonBuses) && p.residence.commonBuses.some(b => myBuses.includes(b))).length : 0;

    if (!areaMatches && !distMatches && !bloodMatches && !busMatches) return '';
    return `<div class="prf-match-bar">
      <span class="prf-match-lbl">${isBn ? 'আপনার সাথে সরাসরি মিল' : 'Your Batch Network'}</span>
      <div class="prf-match-btns">
        ${areaMatches ? `<button type="button" class="prf-match-btn" data-quick-match="area" data-match-val="${esc(myArea)}">${esc(myArea)} <small>${isBn ? bnNum(areaMatches) : areaMatches}</small></button>` : ''}
        ${distMatches ? `<button type="button" class="prf-match-btn" data-quick-match="district" data-match-val="${esc(myDist)}">${esc(myDist)} <small>${isBn ? bnNum(distMatches) : distMatches}</small></button>` : ''}
        ${bloodMatches ? `<button type="button" class="prf-match-btn" data-quick-match="blood" data-match-val="${esc(myBlood)}">${isBn ? `রক্ত ${myBlood}` : `Blood ${myBlood}`} <small>${isBn ? bnNum(bloodMatches) : bloodMatches}</small></button>` : ''}
        ${busMatches && myBuses[0] ? `<button type="button" class="prf-match-btn" data-quick-match="bus" data-match-val="${esc(myBuses[0])}">${esc(myBuses[0])} <small>${isBn ? bnNum(busMatches) : busMatches}</small></button>` : ''}
      </div>
    </div>`;
  }

  function renderOverviewCommandCenter(filtered, isBn) {
    const withContacts = filtered.filter(p => p.contact?.phone || p.contact?.emergencyContact);
    const extraTuition = filtered.filter(p => (p.tuitionStatus || p.academics?.tuitionStatus || '').includes('Has Available Tuition'));
    const seekingTuition = filtered.filter(p => (p.tuitionStatus || p.academics?.tuitionStatus || '') === 'Interested in Tuition');
    const areaGroups = buildGroups(filtered, p => {
      const a = resolveVal(p.residence, 'sylhetArea', 'sylhetAreaCustom');
      return a ? [{ label: a }] : [];
    });
    const commuteGroups = buildGroups(filtered, p => (p.residence?.campusCommute ? [{ label: p.residence.campusCommute }] : []));
    const clubGroups = buildGroups(filtered, p => (Array.isArray(p.biotech?.sustClubs) ? p.biotech.sustClubs.map(c => ({ label: c })) : []));
    const helpGroups = buildGroups(filtered, p => (Array.isArray(p.academics?.helpAreas) ? p.academics.helpAreas.map(h => ({ label: h })) : []));
    const cricketCount = filtered.filter(p => p.sports?.cricketRole && p.sports.cricketRole !== 'Water Boy & Cheer Squad').length;
    const footballCount = filtered.filter(p => p.sports?.footballPosition && p.sports.footballPosition !== 'Supporter').length;
    const jerseyCount = filtered.filter(p => p.biotech?.tshirtSize || p.biotech?.interestedInJersey === 'Yes').length;

    const previewCards = filtered.slice(0, 6);

    return `<div class="prf-cmd-grid">
      <article class="prf-cmd-card">
        <div class="prf-cmd-hd">
          <b>${isBn ? 'জরুরি ও সরাসরি কন্টাক্ট রোস্টার' : 'Emergency & Student Contacts'}</b>
          <span>${isBn ? `${bnNum(withContacts.length)} জন` : `${withContacts.length} active`}</span>
        </div>
        <div class="prf-cmd-rows">
          ${withContacts.slice(0, 3).map(p => {
            const ph = p.contact?.phone || p.contact?.emergencyContact || '';
            return `<div class="prf-cmd-row">
              <strong><button type="button" class="prf-tbl-link" data-view-profile="${esc(p.uid)}">${esc(p.displayName || 'Student')}</button></strong>
              <span>${ph ? `<a class="prf-call-link" href="tel:${esc(ph)}">${esc(ph)}</a>` : '—'}</span>
            </div>`;
          }).join('') || `<div class="count">${isBn ? 'কোনো নম্বর শেয়ার করা হয়নি' : 'No contacts shared yet'}</div>`}
        </div>
        <div class="prf-cmd-ft"><button type="button" class="btn ghost sm" data-dir-subtab="contacts">${isBn ? 'সব নম্বর ও .vcf দেখুন →' : 'Open Contacts & .vcf →'}</button></div>
      </article>

      <article class="prf-cmd-card">
        <div class="prf-cmd-hd">
          <b>${isBn ? 'স্মার্ট এলাকা টিউশন হাব' : 'Tuition Auto-Matcher'}</b>
          <span>${isBn ? `${bnNum(extraTuition.length)} খালি · ${bnNum(seekingTuition.length)} আগ্রহী` : `${extraTuition.length} extra · ${seekingTuition.length} seeking`}</span>
        </div>
        <div class="prf-cmd-rows">
          ${extraTuition.slice(0, 3).map(p => `<div class="prf-cmd-row">
            <strong><button type="button" class="prf-tbl-link" data-view-profile="${esc(p.uid)}">${esc(p.displayName || 'Student')}</button></strong>
            <span>${esc(p.academics?.tuitionArea || 'Sylhet')}</span>
          </div>`).join('') || `<div class="count">${isBn ? 'টিউশন ম্যাচ ও আগ্রহীদের তালিকা দেখুন' : 'View extra tuition offers & seeker preferences'}</div>`}
        </div>
        <div class="prf-cmd-ft"><button type="button" class="btn ghost sm" data-dir-subtab="tuition">${isBn ? 'টিউশন হাব খুলুন →' : 'Open Tuition Hub →'}</button></div>
      </article>

      <article class="prf-cmd-card">
        <div class="prf-cmd-hd">
          <b>${isBn ? 'সিলেট এলাকা ও হল/মেস বণ্টন' : 'Sylhet Areas & Residence'}</b>
          <span>${isBn ? `${bnNum(areaGroups.length)} এলাকা` : `${areaGroups.length} areas`}</span>
        </div>
        <div class="prf-cmd-rows">
          ${areaGroups.slice(0, 3).map(g => `<div class="prf-cmd-row">
            <strong>${esc(g.label)}</strong>
            <span>${isBn ? `${bnNum(g.members.length)} জন` : `${g.members.length} students`}</span>
          </div>`).join('') || `<div class="count">${isBn ? 'সিলেটের আবাসন তথ্য যুক্ত হয়নি' : 'No Sylhet residence info yet'}</div>`}
        </div>
        <div class="prf-cmd-ft"><button type="button" class="btn ghost sm" data-dir-subtab="residence">${isBn ? 'সব এলাকা ও হল দেখুন →' : 'Explore Areas & Halls →'}</button></div>
      </article>

      <article class="prf-cmd-card">
        <div class="prf-cmd-hd">
          <b>${isBn ? 'ক্যাম্পাস যাতায়াত ও আন্তঃজেলা বাস' : 'Commute & Inter-District Buses'}</b>
          <span>${isBn ? `${bnNum(commuteGroups.length)} মাধ্যম` : `${commuteGroups.length} modes`}</span>
        </div>
        <div class="prf-cmd-rows">
          ${commuteGroups.slice(0, 3).map(g => `<div class="prf-cmd-row">
            <strong>${esc(g.label)}</strong>
            <span>${isBn ? `${bnNum(g.members.length)} জন` : `${g.members.length} riders`}</span>
          </div>`).join('') || `<div class="count">${isBn ? 'যাতায়াত ও বাস সহযাত্রী খুঁজুন' : 'Discover campus commute & bus travel buddies'}</div>`}
        </div>
        <div class="prf-cmd-ft"><button type="button" class="btn ghost sm" data-dir-subtab="commute">${isBn ? 'যাতায়াত ও বাস রুট →' : 'Commute & Buses →'}</button></div>
      </article>

      <article class="prf-cmd-card">
        <div class="prf-cmd-hd">
          <b>${isBn ? 'পিয়ার হেল্প, ভার্সন ও SUST ক্লাব' : 'Help Mentors, Alt-Uni & Clubs'}</b>
          <span>${isBn ? `${bnNum(clubGroups.length)} ক্লাব · ${bnNum(helpGroups.length)} বিষয়` : `${clubGroups.length} clubs · ${helpGroups.length} topics`}</span>
        </div>
        <div class="prf-cmd-rows">
          ${clubGroups.slice(0, 3).map(g => `<div class="prf-cmd-row">
            <strong>${esc(g.label)}</strong>
            <span>${isBn ? `${bnNum(g.members.length)} জন` : `${g.members.length} members`}</span>
          </div>`).join('') || `<div class="count">${isBn ? 'সাহায্যের বিষয়, বিকল্প বিশ্ববিদ্যালয় ও ক্লাব তালিকা' : 'Explore peer help mentors, alt-uni & club members'}</div>`}
        </div>
        <div class="prf-cmd-ft"><button type="button" class="btn ghost sm" data-dir-subtab="campus">${isBn ? 'সাহায্য ও ক্লাব দেখুন →' : 'Open Help & Clubs →'}</button></div>
      </article>

      <article class="prf-cmd-card">
        <div class="prf-cmd-hd">
          <b>${isBn ? 'ব্যাচ রাডার, Playing XI ও জার্সি' : 'Radar Analytics & Playing XI'}</b>
          <span>${isBn ? `ক্রিকেট ${bnNum(cricketCount)} · ফুটবল ${bnNum(footballCount)}` : `XI: ${cricketCount}C · ${footballCount}F`}</span>
        </div>
        <div class="prf-cmd-rows">
          <div class="prf-cmd-row"><strong>${isBn ? 'অফিশিয়াল জার্সি অর্ডার তালিকা' : 'Jersey Order Sheet Entries'}</strong><span>${isBn ? `${bnNum(jerseyCount)} জন` : `${jerseyCount} listed`}</span></div>
          <div class="prf-cmd-row"><strong>${isBn ? 'সিলেট জরুরি রাডার ও জীবাণু' : 'Sylhet Emergency Area Radar'}</strong><span>${isBn ? 'ভিজ্যুয়াল চার্ট' : 'Visual Charts'}</span></div>
        </div>
        <div class="prf-cmd-ft">
          <button type="button" class="btn ghost sm" data-dir-subtab="analytics">${isBn ? 'রাডার' : 'Radar'}</button>
          <button type="button" class="btn pri sm" data-dir-subtab="squads">${isBn ? 'Playing XI ও জার্সি →' : 'Playing XI & CSV →'}</button>
        </div>
      </article>
    </div>

    <section class="prf-hd-sec">
      <div class="prf-hd-sec-head">
        <h4>${isBn ? 'দ্রুত ব্যাচমেট কার্ড প্রিভিউ' : 'Featured Verified Batchmates'}</h4>
        <button type="button" class="btn ghost sm" data-dir-subtab="cards">${isBn ? `সব ${bnNum(filtered.length)}টি প্রোফাইল কার্ড দেখুন →` : `Browse All ${filtered.length} Cards →`}</button>
      </div>
      ${renderStudentCardsGrid(previewCards, isBn)}
    </section>`;
  }

  function getFilteredDirectoryList() {
    return sortDirectoryList(dirList.filter(p => {
      const hay = JSON.stringify(p).toLowerCase();
      if (dirFilter.q && !hay.includes(dirFilter.q.trim().toLowerCase())) return false;
      if (dirFilter.blood && (p.bloodGroup || p.identity?.bloodGroup) !== dirFilter.blood) return false;
      if (dirFilter.area) {
        const pArea = resolveVal(p.residence, 'sylhetArea', 'sylhetAreaCustom');
        if (pArea !== dirFilter.area) return false;
      }
      if (dirFilter.tuition && (p.tuitionStatus || p.academics?.tuitionStatus) !== dirFilter.tuition) return false;
      if (dirFilter.bus) {
        const buses = (p.residence && Array.isArray(p.residence.commonBuses)) ? p.residence.commonBuses : [];
        if (!buses.some(b => b.toLowerCase().includes(dirFilter.bus.toLowerCase()))) return false;
      }
      if (dirFilter.roleFilter === 'volunteer' && !(p.emergencyVolunteer || p.biotech?.emergencyVolunteer || '').startsWith('Yes')) return false;
      if (dirFilter.roleFilter === 'leaders' && (!p.batchRole || p.batchRole === 'Supportive Friend')) return false;
      if (dirFilter.readyBloodOnly) {
        const r = getBloodReadiness(p, false);
        if (!r || !r.ready) return false;
      }
      return true;
    }));
  }

  function renderDirectoryResultsHtml(isBn) {
    const filtered = getFilteredDirectoryList();

    const bloodGroupsList = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
    const bloodCounts = {};
    bloodGroupsList.forEach(bg => { bloodCounts[bg] = 0; });
    dirList.forEach(p => {
      const bg = p.bloodGroup || p.identity?.bloodGroup;
      if (bg && bg in bloodCounts) bloodCounts[bg] += 1;
    });

    const bloodCount = filtered.filter(p => p.bloodGroup || p.identity?.bloodGroup).length;
    const readyBloodCount = filtered.filter(p => getBloodReadiness(p, isBn)?.ready).length;
    const tuitionSeekCount = filtered.filter(p => (p.tuitionStatus || p.academics?.tuitionStatus || '').includes('Tuition')).length;
    const extraTuitionCount = filtered.filter(p => (p.tuitionStatus || p.academics?.tuitionStatus || '').includes('Has Available Tuition')).length;
    const emgCount = filtered.filter(p => p.contact?.emergencyContact).length;

    const hasActiveFilter = Boolean(dirFilter.q || dirFilter.blood || dirFilter.area || dirFilter.tuition || dirFilter.bus || dirFilter.roleFilter || dirFilter.readyBloodOnly);

    const spotHtml = (() => {
      const bSpot = renderBirthdaySpotlight(filtered, isBn);
      const tSpot = renderTravelBuddySpotlight(filtered, isBn);
      if (!bSpot && !tSpot) return '';
      return `<div class="prf-spotlight-grid">${bSpot}${tSpot}</div>`;
    })();
    const matchBarHtml = renderMyNetworkMatchBar(isBn);

    let bodyHtml = '';
    if (dirAccessError === 'batch_gate' || dirAccessError === 'unverified') {
      const curEmail = getAuthUser()?.email || '';
      return `<div class="prf-access-gate">
        <span class="prf-gate-k">${isBn ? 'শুধু ব্যাচ সদস্যদের জন্য সংরক্ষিত' : 'BATCH-ONLY ACCESS GATE'}</span>
        <h3>${esc(isBn ? 'ব্যাচ ডিরেক্টরি দেখার অনুমোদন প্রয়োজন' : 'Batch Membership Verification Required')}</h3>
        <p>${esc(isBn
          ? `বর্তমান অ্যাকাউন্ট (${curEmail || 'Unknown'}) দিয়ে ব্যাচ ডিরেক্টরি দেখার অনুমতি নেই। প্রাইভেসি সুরক্ষার জন্য শুধুমাত্র @sust.edu / @student.sust.edu ইমেইল অথবা অ্যাডমিন অনুমোদিত Gmail অ্যাকাউন্ট থেকেই সহপাঠীদের ডিরেক্টরি দেখা যায়।`
          : `Your current account (${curEmail || 'Unknown'}) is not yet allowlisted for the Batch Directory. Only @sust.edu / @student.sust.edu accounts or Gmail addresses approved by your CR/Admin can browse batchmates.`)}</p>
        <div class="frow">
          <button type="button" class="btn pri sm" id="dirRefreshBtn">${isBn ? 'আবার যাচাই করুন' : 'Re-check Access'}</button>
        </div>
      </div>`;
    }
    if (dirLoading && !dirList.length) {
      bodyHtml = `<div class="empty-state"><b>${isBn ? 'ব্যাচ ডিরেক্টরি লোড হচ্ছে…' : 'Loading batch directory…'}</b></div>`;
    } else if (!filtered.length) {
      bodyHtml = `<div class="empty-state">
        <b>${isBn ? 'কোনো ম্যাচিং প্রোফাইল পাওয়া যায়নি' : 'No matching profiles found'}</b>
        <span>${isBn ? 'ফিল্টার বদলে দেখুন অথবা আপনার প্রোফাইল সেভ করুন।' : 'Try adjusting your filters or save your profile in My Profile.'}</span>
        ${hasActiveFilter ? `<button type="button" class="btn ghost sm" id="dirEmptyResetBtn">${isBn ? 'সব ফিল্টার মুছুন' : 'Reset All Filters'}</button>` : ''}
      </div>`;
    } else if (dirSubTab === 'contacts') {
      bodyHtml = renderContactsSection(filtered, isBn);
    } else if (dirSubTab === 'blood_bday') {
      bodyHtml = `${spotHtml}${renderBloodAndBirthdaySection(filtered, isBn)}`;
    } else if (dirSubTab === 'tuition') {
      bodyHtml = renderTuitionSection(filtered, isBn);
    } else if (dirSubTab === 'residence') {
      bodyHtml = renderResidenceSection(filtered, isBn);
    } else if (dirSubTab === 'commute') {
      bodyHtml = renderCommuteSection(filtered, isBn);
    } else if (dirSubTab === 'campus') {
      bodyHtml = renderCampusSection(filtered, isBn);
    } else if (dirSubTab === 'biotech_sports') {
      bodyHtml = renderBiotechAndSportsSection(filtered, isBn);
    } else if (dirSubTab === 'analytics') {
      bodyHtml = renderAnalyticsSection(filtered, isBn);
    } else if (dirSubTab === 'squads') {
      bodyHtml = renderSquadsAndJerseySection(filtered, isBn);
    } else if (dirSubTab === 'cards') {
      bodyHtml = `${matchBarHtml}${renderStudentCardsGrid(filtered, isBn)}`;
    } else {
      bodyHtml = `${matchBarHtml}${spotHtml}${renderOverviewCommandCenter(filtered, isBn)}`;
    }

    const cacheNotice = dirFromCache
      ? (isBn ? ' · অফলাইন জরুরি ক্যাশ থেকে দেখানো হচ্ছে' : ' · Loaded from Offline Emergency Cache')
      : '';

    return `<div class="prf-kpi-strip">
        <button type="button" class="prf-kpi" data-dir-subtab="cards"><small>${isBn ? 'মোট ব্যাচমেট প্রোফাইল' : 'Verified Profiles'}</small><b>${isBn ? bnNum(filtered.length) : filtered.length}</b></button>
        <button type="button" class="prf-kpi" data-dir-subtab="blood_bday"><small>${isBn ? 'রক্তদাতা (প্রস্তুত / মোট)' : 'Blood (Ready / Total)'}</small><b>${isBn ? `${bnNum(readyBloodCount)} / ${bnNum(bloodCount)}` : `${readyBloodCount} / ${bloodCount}`}</b></button>
        <button type="button" class="prf-kpi" data-dir-subtab="tuition"><small>${isBn ? 'অতিরিক্ত টিউশন / আগ্রহী' : 'Extra / Seeking Tuition'}</small><b>${isBn ? `${bnNum(extraTuitionCount)} / ${bnNum(tuitionSeekCount)}` : `${extraTuitionCount} / ${tuitionSeekCount}`}</b></button>
        <button type="button" class="prf-kpi" data-dir-subtab="contacts"><small>${isBn ? 'জরুরি নম্বর যুক্ত' : 'Emergency Numbers'}</small><b>${isBn ? bnNum(emgCount) : emgCount}</b></button>
      </div>

      <div class="prf-blood-bar">
        <div class="prf-blood-btns">
          ${bloodGroupsList.map(bg => `<button type="button" class="prf-blood-btn" aria-pressed="${dirFilter.blood === bg}" data-quick-blood="${bg}">${bg} <small>${isBn ? bnNum(bloodCounts[bg]) : bloodCounts[bg]}</small></button>`).join('')}
        </div>
        <div class="frow">
          <button type="button" class="btn ghost sm" id="dirQuickReadyBtn" aria-pressed="${dirFilter.readyBloodOnly}">${isBn ? 'প্রস্তুত (৯০+ দিন)' : 'Ready 90d+'}</button>
          <button type="button" class="btn ghost sm" data-copy-blood-sos>${isBn ? 'ডোনার SOS কপি' : 'Copy SOS'}</button>
          ${hasActiveFilter ? `<button type="button" class="btn ghost sm" id="dirClearFilters">${isBn ? 'ফিল্টার মুছুন' : 'Clear'}</button>` : ''}
          <button type="button" class="btn ghost sm" id="dirRefreshBtn"${dirLoading ? ' disabled' : ''}>${dirLoading ? (isBn ? 'লোড হচ্ছে…' : 'Refreshing…') : (isBn ? 'রিফ্রেশ' : 'Refresh')}</button>
        </div>
      </div>

      <div class="frow" style="justify-content:space-between">
        <span class="count">${isBn ? `মোট ${bnNum(filtered.length)} জন সাইন-ইন করা ব্যাচমেট${cacheNotice}` : `Showing ${filtered.length} Google-verified batchmate${filtered.length === 1 ? '' : 's'}${cacheNotice}`}</span>
      </div>

      ${bodyHtml}`;
  }

  function renderDirectory(l) {
    const isBn = l === 'bn';
    const areaOpts = Array.from(new Set(
      dirList.map(p => resolveVal(p.residence, 'sylhetArea', 'sylhetAreaCustom')).filter(Boolean)
    )).sort();

    const cntContacts = dirList.filter(p => p.contact?.phone || p.contact?.whatsapp || p.contact?.emergencyContact).length;
    const cntBlood = dirList.filter(p => p.bloodGroup || p.identity?.bloodGroup).length;
    const cntTuition = dirList.filter(p => (p.tuitionStatus || p.academics?.tuitionStatus || '').includes('Tuition')).length;
    const cntStay = dirList.filter(p => resolveVal(p.residence, 'sylhetArea', 'sylhetAreaCustom') || p.residence?.residenceType).length;
    const cntCommute = dirList.filter(p => p.residence?.campusCommute || (Array.isArray(p.residence?.commonBuses) && p.residence.commonBuses.length)).length;

    const subTabs = [
      { id: 'overview', en: 'Command Overview', bn: 'ওভারভিউ', count: 0 },
      { id: 'cards', en: 'All Cards', bn: 'স্টুডেন্ট কার্ড', count: dirList.length },
      { id: 'contacts', en: 'Contacts & .vcf', bn: 'ফোন ও .vcf', count: cntContacts },
      { id: 'blood_bday', en: 'Blood & Birthdays', bn: 'ব্লাড ও জন্মদিন', count: cntBlood },
      { id: 'tuition', en: 'Tuition Hub', bn: 'টিউশন হাব', count: cntTuition },
      { id: 'residence', en: 'Sylhet Areas & Stay', bn: 'এলাকা ও হল/মেস', count: cntStay },
      { id: 'commute', en: 'Commute & Buses', bn: 'যাতায়াত ও বাস', count: cntCommute },
      { id: 'campus', en: 'Version, Uni, Help & Clubs', bn: 'ভার্সন, সাহায্য ও ক্লাব', count: 0 },
      { id: 'biotech_sports', en: 'Microbes, Hangout & Sports', bn: 'জীবাণু, আড্ডা ও খেলা', count: 0 },
      { id: 'analytics', en: 'Radar & Analytics', bn: 'রাডার', count: 0 },
      { id: 'squads', en: 'Playing XI & Jersey', bn: 'স্কোয়াড ও জার্সি', count: 0 }
    ];

    return `<div class="prf-shell">
      <div class="prf-dir-nav" role="tablist" aria-label="Directory Views">
        ${subTabs.map(st => `<button type="button" class="prf-dir-tab" role="tab" aria-selected="${dirSubTab === st.id}" data-dir-subtab="${st.id}">${esc(isBn ? st.bn : st.en)}${st.count > 0 ? `<small>${isBn ? bnNum(st.count) : st.count}</small>` : ''}</button>`).join('')}
      </div>

      <div class="prf-dir-filters">
        <input type="search" class="fld" id="dirSearchIn" placeholder="${isBn ? 'নাম, রেজি, জেলা, এলাকা, ক্লাব, ব্যাকটেরিয়া বা স্কিল খুঁজুন…' : 'Search name, reg, district, area, club, bacteria, skill…'}" value="${esc(dirFilter.q)}">
        <select class="fld" id="dirAreaSel" aria-label="Filter by Sylhet Area">
          <option value="">${isBn ? 'সিলেটের সব এলাকা' : 'All Sylhet Areas'}</option>
          ${areaOpts.map(ar => `<option value="${esc(ar)}"${dirFilter.area === ar ? ' selected' : ''}>${esc(ar)}</option>`).join('')}
        </select>
        <select class="fld" id="dirBloodSel">
          <option value="">${isBn ? 'সব রক্তের গ্রুপ' : 'All Blood Groups'}</option>
          ${['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => `<option value="${bg}"${dirFilter.blood === bg ? ' selected' : ''}>${bg}</option>`).join('')}
        </select>
        <select class="fld" id="dirTuitionSel">
          <option value="">${isBn ? 'সব টিউশন অবস্থা' : 'All Tuition Status'}</option>
          ${['Has Available Tuition (Contact Me!)', 'Interested in Tuition', 'Currently Teaching'].map(ts => `<option value="${esc(ts)}"${dirFilter.tuition === ts ? ' selected' : ''}>${esc(ts)}</option>`).join('')}
        </select>
        <select class="fld" id="dirBusSel">
          <option value="">${isBn ? 'সব বাস রুট' : 'All Bus Services'}</option>
          ${BUS_SERVICES.map(b => `<option value="${esc(b)}"${dirFilter.bus === b ? ' selected' : ''}>${esc(b)}</option>`).join('')}
        </select>
        <select class="fld" id="dirRoleSel">
          <option value="">${isBn ? 'সব ব্যাচমেট' : 'All Batchmates'}</option>
          <option value="volunteer"${dirFilter.roleFilter === 'volunteer' ? ' selected' : ''}>${isBn ? 'জরুরি ভলান্টিয়ার' : 'Emergency Volunteers'}</option>
          <option value="leaders"${dirFilter.roleFilter === 'leaders' ? ' selected' : ''}>${isBn ? 'CR / ব্যাচ দায়িত্বশীল' : 'CR / Batch Coordinators'}</option>
        </select>
        <select class="fld" id="dirSortSel" aria-label="Sort Directory">
          <option value="serial"${dirSort === 'serial' ? ' selected' : ''}>${isBn ? 'ক্রম: রেজি সিরিয়াল' : 'Sort: Reg Serial'}</option>
          <option value="name"${dirSort === 'name' ? ' selected' : ''}>${isBn ? 'ক্রম: নাম (A–Z)' : 'Sort: Name (A–Z)'}</option>
          <option value="blood_ready"${dirSort === 'blood_ready' ? ' selected' : ''}>${isBn ? 'ক্রম: প্রস্তুত রক্তদাতা' : 'Sort: Blood Ready First'}</option>
        </select>
      </div>
      <div class="prf-slot" id="dirResultsSlot">${renderDirectoryResultsHtml(isBn)}</div>
    </div>`;
  }

  const FIELD_LABELS = {
    fullName: ['Full Name', 'পূর্ণ নাম'],
    nickname: ['Nickname', 'ডাকনাম'],
    regNumber: ['Registration No.', 'রেজিস্ট্রেশন নম্বর'],
    bloodGroup: ['Blood Group', 'রক্তের গ্রুপ'],
    dobMonthDay: ['Birthday', 'জন্মদিন'],
    lastBloodDonation: ['Last Donation Date', 'সর্বশেষ রক্তদান'],
    totalBloodDonations: ['Total Blood Donations', 'মোট রক্তদান'],
    willingToDonateBlood: ['Blood Donation Status', 'রক্তদান আগ্রহ'],
    nearestHospital: ['Preferred Hospital', 'নিকটস্থ হাসপাতাল'],
    gender: ['Gender', 'লিঙ্গ'],
    religion: ['Religion', 'ধর্ম'],
    phone: ['Mobile Phone', 'মোবাইল নম্বর'],
    whatsapp: ['WhatsApp Number', 'হোয়াটসঅ্যাপ'],
    emergencyContact: ['Emergency Number', 'জরুরি যোগাযোগ নম্বর'],
    emergencyRelation: ['Emergency Relation', 'জরুরি ব্যক্তির সম্পর্ক'],
    guardianContact: ['Guardian Number', 'অভিভাবকের নম্বর'],
    guardianRelation: ['Guardian Relation', 'অভিভাবকের সম্পর্ক'],
    homeDistrict: ['Home District', 'নিজ জেলা'],
    previousDistrict: ['Previous District', 'পূর্ববর্তী জেলা'],
    viaDhakaDistrict: ['Hub Bus District', 'যাতায়াত জেলা'],
    presentDistrict: ['Present District', 'বর্তমান জেলা'],
    sylhetArea: ['Sylhet Local Area', 'সিলেটের এলাকা'],
    residenceType: ['Residence Type', 'আবাসনের ধরন'],
    hallOrMessName: ['Hall / Mess Name', 'হল / মেসের নাম'],
    campusCommute: ['Campus Commute', 'ক্যাম্পাসে যাতায়াত'],
    commonBuses: ['Inter-District Buses', 'আন্তঃজেলা বাস'],
    primarySchool: ['Primary School', 'প্রাথমিক বিদ্যালয়'],
    highSchool: ['High School', 'উচ্চ বিদ্যালয়'],
    schoolVersion: ['School Medium', 'স্কুলের মাধ্যম'],
    collegeName: ['College Name', 'কলেজের নাম'],
    collegeVersion: ['College Medium', 'কলেজের মাধ্যম'],
    presentInstitution: ['Institution', 'বর্তমান প্রতিষ্ঠান'],
    department: ['Department', 'বিভাগ'],
    session: ['Session', 'সেশন'],
    yearSemester: ['Year & Semester', 'বর্ষ ও সেমিস্টার'],
    altUniversity: ['Alternate University', 'বিকল্প বিশ্ববিদ্যালয়'],
    altSubject: ['Alternate Subject', 'বিকল্প বিষয়'],
    tuitionStatus: ['Tuition Status', 'টিউশন অবস্থা'],
    tuitionArea: ['Tuition Area', 'টিউশন এলাকা'],
    tuitionClass: ['Tuition Class', 'শ্রেণি'],
    tuitionSubjects: ['Subjects Taught', 'পাঠদানের বিষয়'],
    tuitionPrefArea: ['Preferred Area', 'পছন্দের এলাকা'],
    tuitionPrefClass: ['Preferred Class', 'পছন্দের শ্রেণি'],
    tuitionSubScope: ['Subject Scope', 'বিষয়ের ধরন'],
    tuitionSpecificSubjects: ['Specific Subjects', 'নির্দিষ্ট বিষয়'],
    strongCourses: ['Strong 1-1 / 1-2 Courses', 'শক্তিশালী কোর্স'],
    helpAreas: ['Help Topics', 'সহায়তার ক্ষেত্র'],
    researchFields: ['Research Fields', 'গবেষণার ক্ষেত্র'],
    researchTopic: ['Specific Research Topic', 'নির্দিষ্ট গবেষণার বিষয়'],
    achievements: ['Achievements', 'অর্জন'],
    softwareSkills: ['Software & Lab Tools', 'সফটওয়্যার ও ল্যাব স্কিল'],
    batchRole: ['Batch Role', 'ব্যাচে ভূমিকা'],
    emergencyVolunteer: ['Emergency Volunteer', 'জরুরি ভলান্টিয়ার'],
    practicalSkills: ['Practical Skills', 'প্র্যাকটিক্যাল দক্ষতা'],
    sustClubs: ['SUST Clubs Joined', 'SUST ক্লাব'],
    interestedInJersey: ['Batch Jersey', 'ব্যাচ জার্সি আগ্রহ'],
    tshirtSize: ['Jersey / T-Shirt Size', 'জার্সি সাইজ'],
    jerseyName: ['Jersey Back Name', 'জার্সির নাম'],
    jerseyNumber: ['Jersey Number', 'জার্সি নম্বর'],
    favBacteria: ['Favourite Bacteria', 'প্রিয় ব্যাকটেরিয়া'],
    favVirus: ['Favourite Virus', 'প্রিয় ভাইরাস'],
    favFungus: ['Favourite Fungus', 'প্রিয় ছত্রাক'],
    favScientist: ['Favourite Scientist', 'প্রিয় বিজ্ঞানী'],
    favHangout: ['Favourite Hangout Spot', 'প্রিয় আড্ডাখানা'],
    sylhetVisited: ['Sylhet Spots Visited', 'সিলেটে ভ্রমণকৃত স্থান'],
    foodAllergies: ['Food Allergies', 'খাদ্য অ্যালার্জি'],
    medicalConditions: ['Medical Conditions', 'স্বাস্থ্য সতর্কতা'],
    interestedInSports: ['Sports Participation', 'খেলাধুলা'],
    cricketRole: ['Cricket Role', 'ক্রিকেট ভূমিকা'],
    cricketBattingPos: ['Batting Position', 'ব্যাটিং পজিশন'],
    cricketBowlerType: ['Bowler Type', 'বোলিং ধরন'],
    cricketBowlingArm: ['Bowling Arm', 'বোলিং হাত'],
    footballPosition: ['Football Position', 'ফুটবল পজিশন'],
    hobbies: ['Hobbies', 'শখ']
  };

  function formatFieldPairs(obj, isBn, skipKeys = []) {
    if (!obj || typeof obj !== 'object') return [];
    const pairs = [];
    for (const [k, v] of Object.entries(obj)) {
      if (skipKeys.includes(k) || k.endsWith('Custom') || v == null || v === '' || (Array.isArray(v) && !v.length)) continue;
      let resolved = v;
      if (typeof v === 'string' && v === 'Custom' && obj[k + 'Custom']) {
        resolved = obj[k + 'Custom'];
      }
      const labelEntry = FIELD_LABELS[k];
      const label = labelEntry ? (isBn ? labelEntry[1] : labelEntry[0]) : k.replace(/([A-Z])/g, ' $1');
      if (Array.isArray(resolved) && typeof resolved[0] === 'object') {
        const formatted = resolved.filter(x => x && (x.label || x.url)).map(x => `${x.label || 'Link'}: ${x.url || ''}`).join(' | ');
        if (formatted) pairs.push({ key: k, label, val: formatted });
      } else if (typeof resolved === 'object' && !Array.isArray(resolved)) {
        const nonDefault = Object.entries(resolved).filter(([, tv]) => tv && tv !== 'Will Try in Future').map(([tk, tv]) => `${tk}: ${tv}`);
        if (nonDefault.length) pairs.push({ key: k, label, val: nonDefault.join(', ') });
      } else {
        pairs.push({ key: k, label, val: Array.isArray(resolved) ? resolved.join(', ') : String(resolved) });
      }
    }
    return pairs;
  }

  function renderDetailModal(p, l) {
    const isBn = l === 'bn';
    const secs = Array.isArray(p.publicSectors) ? p.publicSectors : [];
    const phone = p.contact?.phone || '';
    const emgPhone = p.contact?.emergencyContact || '';
    const waHref = makeWaUrl(p.contact?.whatsapp || phone, `হাই ${p.displayName || ''}, GENESIS 22 (GEB 25-26), SUST থেকে বলছি।`);
    const verified = isSustVerified(p);
    const hasContact = Boolean(phone || p.contact?.whatsapp || emgPhone);

    const pArea = resolveVal(p.residence, 'sylhetArea', 'sylhetAreaCustom');
    const pDist = String(p.residence?.homeDistrict || '').trim();
    const pBuses = Array.isArray(p.residence?.commonBuses) ? p.residence.commonBuses : [];
    const connectedPeers = dirList
      .filter(o => o.uid && o.uid !== p.uid)
      .map(o => {
        let score = 0;
        const reasons = [];
        if (pArea && resolveVal(o.residence, 'sylhetArea', 'sylhetAreaCustom') === pArea) { score += 3; reasons.push(pArea); }
        if (pDist && String(o.residence?.homeDistrict || '').trim() === pDist) { score += 2; reasons.push(pDist); }
        const sharedBus = pBuses.find(b => Array.isArray(o.residence?.commonBuses) && o.residence.commonBuses.includes(b));
        if (sharedBus) { score += 1; reasons.push(sharedBus); }
        return { o, score, reason: reasons[0] || '' };
      })
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const modalAvatar = safeImgUrl(p.photoURL);
    return `<div class="prf-modal-bg" id="prfModalBg" role="dialog" aria-modal="true">
      <div class="prf-modal">
        <div class="prf-modal-hd">
          <div class="prf-user">
            ${modalAvatar ? `<img class="prf-av" src="${esc(modalAvatar)}" width="56" height="56" alt="" referrerpolicy="no-referrer">` : `<span class="prf-av-ch" style="width:56px;height:56px;font-size:20px">${esc((p.displayName || 'G').slice(0, 1).toUpperCase())}</span>`}
            <div class="prf-user-meta">
              <b>${detailTitlePrefix ? esc(detailTitlePrefix + ' · ') : ''}${esc(p.displayName || 'Student')}${p.nickname ? ` · "${esc(p.nickname)}"` : ''}${verified ? `<span class="prf-verified">${VERIFIED_SVG} Verified SUSTian</span>` : ''}</b>
              <div class="prf-meta-line">
                ${p.batchRole ? `<span>${esc(p.batchRole)}</span>` : ''}
                ${p.bloodGroup ? `<span>${esc(p.bloodGroup)}</span>` : ''}
                ${p.emergencyVolunteer ? `<span>${esc(p.emergencyVolunteer)}</span>` : ''}
              </div>
            </div>
          </div>
          <div class="frow">
            ${phone ? `<a class="btn ghost sm" href="tel:${esc(phone)}">${isBn ? 'কল' : 'Call'}</a>` : ''}
            ${emgPhone ? `<a class="btn ghost sm" href="tel:${esc(emgPhone)}">${isBn ? 'জরুরি কল' : 'Emergency Call'}</a>` : ''}
            ${waHref ? `<a class="btn ghost sm" href="${esc(waHref)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
            ${hasContact && p.uid ? `<button type="button" class="btn ghost sm" data-vcf-uid="${esc(p.uid)}">${isBn ? 'ফোনে সেভ (.vcf)' : 'Save Contact (.vcf)'}</button>` : ''}
            <button type="button" class="btn pri sm" id="prfModalClose">${isBn ? 'বন্ধ করুন' : 'Close'}</button>
          </div>
        </div>
        ${p.hiddenFromDirectory ? `<div class="empty-state"><b>${isBn ? 'প্রোফাইল ব্যাচ ডিরেক্টরি থেকে লুকানো আছে' : 'Profile is hidden from Batch Directory'}</b><span>${isBn ? 'আপনার মাস্টার অপ্ট-আউট চালু থাকায় কোনো পাবলিক কার্ড বা তথ্য ডিরেক্টরিতে শেয়ার হচ্ছে না।' : 'Your master opt-out is enabled, so no public directory card or fields are shared.'}</span></div>` : (secs.map(secId => {
          const meta = SECTORS.find(s => s.id === secId);
          if (secId === 'signature' && p.signature?.svgPath) {
            return `<div class="prf-detail-sec">
              <h4>${esc(meta ? (isBn ? meta.bn : meta.en) : secId)}</h4>
              <div class="prf-sig-preview" style="min-height:110px">
                <svg viewBox="0 0 420 140" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${esc(p.signature.svgPath)}"/></svg>
              </div>
            </div>`;
          }
          const dataObj = p[secId];
          const pairs = formatFieldPairs(dataObj, isBn, ['provideNid', 'photoURL', 'dobMonth', 'dobDay', 'verifiedSust']);
          if (!pairs.length) return '';
          return `<div class="prf-detail-sec">
            <h4>${esc(meta ? (isBn ? meta.bn : meta.en) : secId)}</h4>
            <dl class="prf-dl">
              ${pairs.map(item => {
                const isPhoneKey = ['phone', 'whatsapp', 'emergencyContact', 'guardianContact'].includes(item.key);
                const isUrlKey = ['facebookUrl', 'instagramUrl', 'twitterUrl', 'linkedinUrl', 'portfolioUrl', 'githubUrl', 'kaggleUrl', 'leetcodeUrl'].includes(item.key) && Boolean(safeHref(item.val));
                const cleanSocialHref = isUrlKey ? safeHref(item.val) : '';
                const valMarkup = isPhoneKey
                  ? `<a class="prf-call-link" href="tel:${esc(item.val)}">${esc(item.val)}</a>`
                  : cleanSocialHref
                    ? `<a class="prf-call-link" href="${esc(cleanSocialHref)}" target="_blank" rel="noopener">${esc(item.val)}</a>`
                    : esc(item.val);
                return `<div><dt>${esc(item.label)}</dt><dd>${valMarkup}</dd></div>`;
              }).join('')}
            </dl>
          </div>`;
        }).join('') || `<div class="empty-state"><b>${isBn ? 'কোনো তথ্য পাবলিক করা হয়নি' : 'No public fields shared yet'}</b><span>${isBn ? 'যেই যেই তথ্য পাবলিক টগল করবেন, সেগুলোই শুধু এখানে দেখাবে।' : 'Only fields toggled Public appear here for signed-in batchmates.'}</span></div>`)}
        ${connectedPeers.length ? `<div class="prf-modal-sim">
          <h4>${isBn ? 'সংযুক্ত সহপাঠী (একই এলাকা / জেলা / বাস)' : 'Connected Batchmates (Same Area, District or Bus)'}</h4>
          <div class="prf-sim-list">
            ${connectedPeers.map(x => `<button type="button" class="prf-match-btn" data-view-profile="${esc(x.o.uid)}">${esc(x.o.displayName || 'Student')} <small>${esc(x.reason)}</small></button>`).join('')}
          </div>
        </div>` : ''}
      </div>
    </div>`;
  }

  function renderSectorNavHtml(isBn) {
    const visibleSectors = SECTORS.filter(s => {
      if (!fieldSearch.trim()) return true;
      const q = fieldSearch.trim().toLowerCase();
      return (s.en + ' ' + s.bn + ' ' + s.descEn + ' ' + s.descBn + ' ' + (s.keywords || '')).toLowerCase().includes(q);
    });
    return visibleSectors.map(s => {
      const keys = SECTOR_FIELD_MAP[s.id] || [];
      const pubCnt = keys.filter(k => isFieldPub(s.id, k)).length;
      return `<button type="button" class="prf-sec-btn${activeSector === s.id ? ' on' : ''}" data-prf-sec="${s.id}">
        <span class="prf-sec-ix">${s.ix}</span>
        <span>${esc(isBn ? s.bn : s.en)}</span>
        <span class="prf-vis-tag${pubCnt > 0 ? ' pub' : ''}">${pubCnt}/${keys.length}</span>
      </button>`;
    }).join('');
  }

  function render() {
    const mount = document.getElementById('profileMount');
    if (!mount) return;
    if (isRendering) {
      needsRerender = true;
      return;
    }
    isRendering = true;
    try {
      const l = getLang();
      const isBn = l === 'bn';
      const user = getAuthUser();

      if (!user) {
        const gSvg = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.9-2.1-6.8-5H1.2v3.1C3.2 21.4 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3V6.6H1.2C.4 8.2 0 10.1 0 12s.4 3.8 1.2 5.4l4-3.1z"/><path fill="#EA4335" d="M12 4.7c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.6 1.2 6.6l4 3.1c.9-2.9 3.6-5 6.8-5z"/></svg>`;
        const directSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>`;
        const approvalSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>`;
        const helixSvg = `<svg class="prf-helix-bg" viewBox="0 0 160 160" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><path d="M35 15c35 22 55 38 90 60M125 15c-35 22-55 38-90 60M35 75c35 22 55 38 90 60M125 75c-35 22-55 38-90 60"/><line x1="48" y1="24" x2="112" y2="24"/><line x1="48" y1="66" x2="112" y2="66"/><line x1="48" y1="84" x2="112" y2="84"/><line x1="48" y1="126" x2="112" y2="126"/></svg>`;
        mount.innerHTML = `<div class="prf-gate">
          <div class="prf-entry-grid">
            <div class="prf-entry-main">
              <span class="prf-gate-k">GENESIS 22 · GEB 22ND BATCH</span>
              <h3>${esc(isBn ? 'GEB ২২তম স্টুডেন্ট প্রোফাইল' : 'GEB 22nd Student Profile')}</h3>
              <p class="prf-entry-lead">${esc(isBn
                ? 'SUST জেনেটিক ইঞ্জিনিয়ারিং ও বায়োটেকনোলজি (সেশন ২০২৫–২৬) শিক্ষার্থীদের ভেরিফায়েড প্রোফাইল ও ব্যাচ ডিরেক্টরি।'
                : 'Verified profile vault & batch directory exclusively for GEB SUST (Session 2025–26) students.')}</p>
              <div class="prf-entry-paths">
                <div class="prf-entry-path">
                  <span class="prf-path-ico">${directSvg}</span>
                  <div class="prf-path-copy">
                    <strong>@sust.edu / @student.sust.edu</strong>
                    <span>${esc(isBn
                      ? 'তাৎক্ষণিক ভেরিফিকেশন · লগইন করলেই সরাসরি অ্যাকাউন্ট তৈরি হবে।'
                      : 'Instant verification · Create and access your profile immediately.')}</span>
                  </div>
                </div>
                <div class="prf-entry-path">
                  <span class="prf-path-ico is-approval">${approvalSvg}</span>
                  <div class="prf-path-copy">
                    <strong>@gmail.com</strong>
                    <span>${esc(isBn
                      ? 'লগইনের পর অ্যাডমিনের কাছে অনুমোদন যাবে · অ্যাডমিন অনুমোদন করলে অ্যাকাউন্ট চালু হবে।'
                      : 'Requires Admin approval · Account activates once verified by batch Admin.')}</span>
                  </div>
                </div>
              </div>
              <div class="prf-entry-actions">
                <button type="button" class="btn pri prf-google-btn" id="prfGateSignIn"${authBusy ? ' disabled' : ''}>
                  <span class="prf-google-mark">${gSvg}</span>
                  <span>${authBusy ? (isBn ? 'সাইন-ইন হচ্ছে…' : 'Signing in…') : (isBn ? 'Google দিয়ে প্রবেশ করুন' : 'Continue with Google')}</span>
                </button>
              </div>
            </div>
            <aside class="prf-entry-spec">
              ${helixSvg}
              <div class="prf-spec-hd">
                <small>${isBn ? 'অ্যাক্সেস স্পেসিফিকেশন' : 'ACCESS PROTOCOL'}</small>
                <b>${isBn ? 'ব্যাচ পরিচয় যাচাই' : 'Batch Credential Check'}</b>
              </div>
              <dl class="prf-spec-rows">
                <div class="prf-spec-row"><dt>${isBn ? 'বিভাগ' : 'DEPARTMENT'}</dt><dd>GEB · SUST</dd></div>
                <div class="prf-spec-row"><dt>${isBn ? 'ব্যাচ' : 'COHORT'}</dt><dd>22nd (SUST 36th)</dd></div>
                <div class="prf-spec-row"><dt>${isBn ? 'সরাসরি প্রবেশ' : 'DIRECT ACCESS'}</dt><dd>@sust.edu</dd></div>
                <div class="prf-spec-row"><dt>${isBn ? 'অন্য ইমেইল' : 'GMAIL ACCESS'}</dt><dd>${isBn ? 'অ্যাডমিন অনুমোদন' : 'Admin Approval'}</dd></div>
              </dl>
              <p class="prf-spec-foot">${esc(isBn
                ? 'শিক্ষার্থীদের ব্যক্তিগত তথ্য ও ফোন নম্বর সুরক্ষার জন্য শুধুমাত্র অনুমোদিত ব্যাচমেটদের জন্যই ডিরেক্টরি উন্মুক্ত।'
                : 'Built to protect student phone numbers, emergency contacts, and private batch records.')}</p>
            </aside>
          </div>
        </div>`;
        return;
      }

      if (loadingOwn && (!accessState || !accessState.checked)) {
        mount.innerHTML = `<div class="prf-gate" style="padding:36px">
          <span class="prf-gate-k">GENESIS 22 · VERIFYING CREDENTIALS</span>
          <h3>${esc(isBn ? 'আপনার অ্যাকাউন্ট যাচাই করা হচ্ছে…' : 'Verifying batch credentials…')}</h3>
        </div>`;
        return;
      }

      if (accessState && !accessState.allowed) {
        const req = accessState.request || null;
        const reqStatus = accessState.requestStatus || (req ? req.status : 'none');
        const isUnverified = accessState.reason === 'unverified';
        const showPending = !isUnverified && reqStatus === 'pending' && !reqEditing;
        const showRejected = !isUnverified && reqStatus === 'rejected';
        const preName = (req && req.fullName) || user.displayName || '';
        const preReg = (req && req.regNumber) || '';
        const preNote = (req && req.note) || '';
        const avHtml = safeImgUrl(user.photoURL)
          ? `<img src="${esc(safeImgUrl(user.photoURL))}" width="44" height="44" alt="" referrerpolicy="no-referrer">`
          : `<span class="prf-app-user-ch">${esc((user.displayName || user.email || 'G').slice(0, 1).toUpperCase())}</span>`;

        let appBodyHtml = '';
        if (isUnverified) {
          appBodyHtml = `<div class="prf-app-body">
            <span class="prf-gate-k">EMAIL VERIFICATION REQUIRED</span>
            <h3>${esc(isBn ? 'ভেরিফায়েড Google ইমেইল প্রয়োজন' : 'Verified Email Required')}</h3>
            <p>${esc(isBn
              ? 'অনুগ্রহ করে ভেরিফায়েড @sust.edu অথবা Google অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।'
              : 'Please sign in with a verified @sust.edu or Google account to continue.')}</p>
            <div class="frow">
              <button type="button" class="btn pri sm" id="prfCheckAccessBtn">${isBn ? 'আবার যাচাই করুন' : 'Re-check Status'}</button>
            </div>
          </div>`;
        } else if (showPending) {
          appBodyHtml = `<div class="prf-app-body">
            <span class="prf-gate-k">${isBn ? 'অ্যাডমিন অনুমোদনের অপেক্ষায়' : 'PENDING ADMIN APPROVAL'}</span>
            <h3>${esc(isBn ? 'আপনার অনুমোদন অনুরোধ অ্যাডমিনের কাছে পাঠানো হয়েছে' : 'Approval Request Sent to Batch Admin')}</h3>
            <p>${esc(isBn
              ? 'GEB ২২তম ব্যাচের অ্যাডমিন আপনার তথ্য যাচাই করে অনুমোদন দিলে আপনার স্টুডেন্ট প্রোফাইল অ্যাকাউন্ট স্বয়ংক্রিয়ভাবে তৈরি হয়ে যাবে।'
              : 'Your request is in the Admin review queue. Once approved by a GEB 22nd Admin, your Student Profile workspace will unlock automatically.')}</p>
            <dl class="prf-req-summary">
              <div><dt>${isBn ? 'পূর্ণ নাম' : 'FULL NAME'}</dt><dd>${esc(req?.fullName || user.displayName || '—')}</dd></div>
              <div><dt>${isBn ? 'রেজিস্ট্রেশন নং' : 'REG NUMBER'}</dt><dd>${esc(req?.regNumber || '—')}</dd></div>
              <div><dt>${isBn ? 'ইমেইল' : 'EMAIL'}</dt><dd>${esc(user.email || '')}</dd></div>
              ${req?.note ? `<div><dt>${isBn ? 'নোট' : 'NOTE'}</dt><dd>${esc(req.note)}</dd></div>` : ''}
            </dl>
            <div class="frow">
              <button type="button" class="btn pri sm" id="prfCheckAccessBtn"${loadingOwn ? ' disabled' : ''}>${loadingOwn ? (isBn ? 'যাচাই হচ্ছে…' : 'Checking…') : (isBn ? 'অনুমোদন যাচাই করুন' : 'Check Approval Status')}</button>
              <button type="button" class="btn ghost sm" id="prfEditReqBtn">${isBn ? 'তথ্য সংশোধন করুন' : 'Edit Request'}</button>
            </div>
          </div>`;
        } else {
          appBodyHtml = `<div class="prf-app-body">
            <span class="prf-gate-k">${isBn ? '@gmail.com ভেরিফিকেশন গেট' : 'ADMIN APPROVAL GATE'}</span>
            <h3>${esc(isBn ? 'অ্যাকাউন্ট খুলতে অ্যাডমিন অনুমোদন অনুরোধ পাঠান' : 'Request Admin Approval to Create Profile')}</h3>
            <p>${esc(isBn
              ? '@sust.edu ইমেইল ছাড়া @gmail.com দিয়ে অ্যাকাউন্ট তৈরি করতে নিচের তথ্যগুলো দিয়ে অ্যাডমিনের কাছে অনুরোধ পাঠান। অ্যাডমিন অনুমোদন করলে প্রোফাইল চালু হবে।'
              : 'Instant profile creation is enabled for @sust.edu accounts. Submit your GEB 22nd batch details below—your account will unlock immediately after Admin approval.')}</p>
            ${showRejected ? `<div class="prf-app-alert"><b>${esc(isBn ? 'পূর্ববর্তী অনুরোধটি অনুমোদিত হয়নি' : 'Previous request was not approved')}</b>${req?.adminNote ? ` — ${esc(req.adminNote)}` : (isBn ? ' — তথ্য যাচাই করে আবার পাঠাতে পারেন অথবা @sust.edu ইমেইল ব্যবহার করুন।' : ' — Update your batch details below to resubmit, or sign in with @sust.edu.')}</div>` : ''}
            <form id="prfReqForm" class="prf-app-form">
              <div class="prf-app-fields">
                <div class="prf-app-field">
                  <label for="prfReqName">${isBn ? 'পূর্ণ নাম *' : 'Full Name *'}</label>
                  <input type="text" class="fld" id="prfReqName" value="${esc(preName)}" maxlength="120" placeholder="e.g. Shanto Das" required>
                </div>
                <div class="prf-app-field">
                  <label for="prfReqReg">${isBn ? 'SUST রেজিস্ট্রেশন নম্বর *' : 'SUST Registration No. *'}</label>
                  <input type="text" class="fld prf-mono" id="prfReqReg" value="${esc(preReg)}" maxlength="40" placeholder="2025512110XX" required>
                </div>
                <div class="prf-app-field is-full">
                  <label for="prfReqNote">${isBn ? 'পরিচয় নোট (ঐচ্ছিক)' : 'Verification Note (Optional)'}</label>
                  <input type="text" class="fld" id="prfReqNote" value="${esc(preNote)}" maxlength="240" placeholder="${isBn ? 'যেমন: GEB 22nd · নিজ জেলা বা CR-কে পরিচিতি নোট' : 'e.g. GEB 22nd Batch · Hall / Home District'}">
                </div>
              </div>
              <div class="frow">
                <button type="button" class="btn pri" id="prfReqSubmitBtn"${reqSubmitting ? ' disabled' : ''}>
                  ${reqSubmitting ? (isBn ? 'পাঠানো হচ্ছে…' : 'Sending Request…') : (isBn ? 'অ্যাডমিনের কাছে অনুমোদন পাঠান →' : 'Send Approval Request to Admin →')}
                </button>
                ${reqEditing ? `<button type="button" class="btn ghost sm" id="prfCancelEditReqBtn">${isBn ? 'বাতিল' : 'Cancel'}</button>` : ''}
              </div>
            </form>
          </div>`;
        }

        mount.innerHTML = `<div class="prf-approval">
          <div class="prf-app-user">
            <div class="prf-app-user-id">
              ${avHtml}
              <div class="prf-app-user-meta">
                <b>${esc(user.displayName || 'Google Account')}</b>
                <span>${esc(user.email || '')}</span>
              </div>
            </div>
            <button type="button" class="btn ghost sm" id="prfSignOutBtn">${isBn ? 'অন্য অ্যাকাউন্টে যান' : 'Switch Account'}</button>
          </div>
          ${appBodyHtml}
        </div>`;
        return;
      }

      const dobInfo = calcAgeAndZodiac(profile.identity.dob);
      const pct = computeCompletionPct();
      const verified = isSustVerified(profile, user);
      const curSecMeta = SECTORS.find(s => s.id === activeSector) || SECTORS[0];
      const secFieldKeys = SECTOR_FIELD_MAP[curSecMeta.id] || [];
      const pubInCurSec = secFieldKeys.filter(k => isFieldPub(curSecMeta.id, k)).length;
      const isSecMostlyPublic = pubInCurSec > 0;

      const secIndex = SECTORS.findIndex(s => s.id === activeSector);
      const prevSec = secIndex > 0 ? SECTORS[secIndex - 1] : null;
      const nextSec = secIndex < SECTORS.length - 1 ? SECTORS[secIndex + 1] : null;

      const syncText = saving
        ? (isBn ? 'ক্লাউডে সেভ হচ্ছে…' : 'Saving to cloud…')
        : isDirty
          ? (isBn ? 'অসংরক্ষিত পরিবর্তন (অটো-সেভ চালু)' : 'Unsaved edits (auto-sync active)')
          : lastSavedAt
            ? (isBn ? `সেভ সম্পন্ন · ${lastSavedAt}` : `Saved to cloud · ${lastSavedAt}`)
            : (isBn ? 'প্রতিটি তথ্যের পাশে আলাদা Public/Private সুইচ আছে' : 'Granular Public/Private control on every field');
      const syncCls = saving ? '' : isDirty ? ' is-dirty' : lastSavedAt ? ' is-saved' : '';

      const needsQuickStart = !quickStartDismissed && (
        !String(profile.identity?.fullName || '').trim() ||
        !String(profile.identity?.regNumber || '').trim() ||
        !String(profile.identity?.bloodGroup || '').trim() ||
        !String(profile.residence?.sylhetArea || '').trim()
      );

      const quickStartHtml = needsQuickStart ? `<div class="prf-quickstart" id="prfQuickStartBox">
        <div class="prf-qs-hd">
          <div>
            <b>${isBn ? '৬০-সেকেন্ডের কুইক-স্টার্ট সেটআপ' : '60-Second Quick-Start Profile Setup'}</b>
            <small>${isBn ? 'লম্বা ফর্ম ছাড়াই শুধু ৪টি মূল তথ্য দিয়ে প্রোফাইল চালু করুন (Cover Maker ও DNA কার্ডে অটো বসবে)' : 'Launch your profile in 60s with just 4 essentials — auto-fills Cover Maker & DNA Card'}</small>
          </div>
          <button type="button" class="btn ghost sm" id="prfQuickDismissBtn">${isBn ? 'বাদ দিন' : 'Skip'}</button>
        </div>
        <div class="prf-qs-grid">
          <div class="prf-qs-field">
            <label for="prfQsName">${isBn ? 'পূর্ণ নাম' : 'Full Name'}</label>
            <input type="text" class="fld" id="prfQsName" value="${esc(profile.identity?.fullName || user.displayName || '')}" placeholder="e.g. Shanto Das">
          </div>
          <div class="prf-qs-field">
            <label for="prfQsReg">${isBn ? 'রেজিস্ট্রেশন নং' : 'Reg Number'}</label>
            <input type="text" class="fld prf-mono" id="prfQsReg" value="${esc(profile.identity?.regNumber || '')}" placeholder="2025512110XX">
          </div>
          <div class="prf-qs-field">
            <label for="prfQsBlood">${isBn ? 'রক্তের গ্রুপ' : 'Blood Group'}</label>
            <select class="fld" id="prfQsBlood">
              <option value="">${isBn ? 'বাছাই করুন…' : 'Select…'}</option>
              ${['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => `<option value="${bg}"${profile.identity?.bloodGroup === bg ? ' selected' : ''}>${bg}</option>`).join('')}
            </select>
          </div>
          <div class="prf-qs-field">
            <label for="prfQsArea">${isBn ? 'সিলেটের বর্তমান এলাকা' : 'Sylhet Area'}</label>
            <select class="fld" id="prfQsArea">
              <option value="">${isBn ? 'এলাকা বাছাই…' : 'Select area…'}</option>
              ${SYLHET_AREAS.map(ar => `<option value="${esc(ar)}"${profile.residence?.sylhetArea === ar ? ' selected' : ''}>${esc(ar)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="frow" style="justify-content:flex-end">
          <button type="button" class="btn pri sm" id="prfQuickSaveBtn"${saving ? ' disabled' : ''}>${isBn ? '৬০-সেকেন্ড সেভ ও চালু করুন →' : 'Save 60s Quick Profile →'}</button>
        </div>
      </div>` : '';

      mount.innerHTML = `<div class="prf-shell">
        <div class="prf-hero">
          <div class="prf-user">
            <div class="prf-av-wrap">
              ${safeImgUrl(profile.identity.photoURL || user.photoURL)
                ? `<img class="prf-av" src="${esc(safeImgUrl(profile.identity.photoURL || user.photoURL))}" width="64" height="64" alt="" referrerpolicy="no-referrer">`
                : `<span class="prf-av-ch">${esc((profile.identity.fullName || user.displayName || 'G').slice(0, 1).toUpperCase())}</span>`}
            </div>
            <div class="prf-user-meta">
              <b>${esc(profile.identity.fullName || user.displayName || 'GENESIS 22 Student')}${profile.identity.nickname ? ` (${esc(profile.identity.nickname)})` : ''}${verified ? `<span class="prf-verified">${VERIFIED_SVG} Verified SUSTian</span>` : ''}</b>
              <div class="prf-meta-line">
                <span>${esc(user.email || '')}</span>
                ${profile.identity.regNumber ? `<span>${esc(profile.identity.regNumber)}</span>` : ''}
                ${profile.identity.bloodGroup ? `<span>${esc(profile.identity.bloodGroup)}</span>` : ''}
                <span>${isBn ? 'বয়স' : 'Age'}: ${esc(isBn ? dobInfo.ageBn : dobInfo.ageEn)}</span>
                <span>${isBn ? 'রাশি' : 'Zodiac'}: ${esc(isBn ? dobInfo.zodiacBn : dobInfo.zodiacEn)}</span>
              </div>
            </div>
          </div>
          <div class="prf-hero-right">
            <div class="prf-ring-wrap">
              <div class="prf-ring" style="--pct:${pct}"><div class="prf-ring-in">${isBn ? bnNum(pct) : pct}%</div></div>
              <div class="prf-ring-txt">
                <small>${isBn ? 'প্রোফাইল সম্পন্ন' : 'Completion'}</small>
                <strong>GENESIS 22</strong>
              </div>
            </div>
            <div class="prf-top-acts">
              <button type="button" class="btn ghost sm" id="prfPreviewBtn">${isBn ? 'পাবলিক প্রিভিউ' : 'Preview Public'}</button>
              <button type="button" class="btn pri sm" id="prfSaveBtn"${saving || loadingOwn ? ' disabled' : ''}>
                ${saving ? (isBn ? 'সেভ হচ্ছে…' : 'Saving…') : loadingOwn ? (isBn ? 'লোড হচ্ছে…' : 'Loading…') : (isBn ? 'প্রোফাইল সেভ করুন' : 'Save Profile')}
              </button>
              <button type="button" class="btn ghost sm" id="prfSignOutBtn">${isBn ? 'সাইন-আউট' : 'Sign Out'}</button>
            </div>
          </div>
        </div>

        <div class="prf-mode-bar">
          <div class="prf-tabs" role="tablist">
            <button type="button" role="tab" aria-selected="${activeTab === 'editor'}" data-prf-tab="editor">${isBn ? 'আমার প্রোফাইল এডিট' : 'My Profile'}</button>
            <button type="button" role="tab" aria-selected="${activeTab === 'directory'}" data-prf-tab="directory">${isBn ? 'ব্যাচ ডিরেক্টরি (সাইন-ইন করা)' : 'Batch Directory'}</button>
          </div>
          <span class="prf-sync-txt${syncCls}">${esc(syncText)}</span>
        </div>

        ${activeTab === 'directory'
          ? renderDirectory(l)
          : `${quickStartHtml}<div class="prf-workspace">
              <aside class="prf-rail">
                <input type="search" class="fld prf-rail-search" id="prfSecSearch" placeholder="${isBn ? 'যেকোনো তথ্য খুঁজুন…' : 'Jump to any topic…'}" value="${esc(fieldSearch)}">
                <div class="prf-sec-nav" id="prfSecNavList">
                  ${renderSectorNavHtml(isBn)}
                </div>
                <div class="prf-presets">
                  <span class="prf-presets-lbl">${isBn ? '১-ক্লিক প্রাইভেসি প্রিসেট' : 'Quick Privacy Presets'}</span>
                  <div class="prf-preset-btns">
                    <button type="button" class="prf-preset-btn" data-privacy-preset="campus_safe"><span>${isBn ? 'ক্যাম্পাস সেফ মোড' : 'Campus Safe Mode'}</span><small>${isBn ? 'ফোন প্রাইভেট' : 'Safe'}</small></button>
                    <button type="button" class="prf-preset-btn" data-privacy-preset="emergency_hero"><span>${isBn ? 'ইমার্জেন্সি হিরো মোড' : 'Emergency Hero'}</span><small>${isBn ? 'ফোন ও ব্লাড' : 'SOS'}</small></button>
                    <button type="button" class="prf-preset-btn" data-privacy-preset="strict_private"><span>${isBn ? 'কঠোর প্রাইভেট মোড' : 'Strict Private'}</span><small>${isBn ? 'শুধু ব্যাচ শেয়ার' : 'Min'}</small></button>
                  </div>
                </div>
                <div class="prf-bulk">
                  <button type="button" class="btn ghost sm" id="prfAllPubBtn">${isBn ? 'সব Public' : 'All Public'}</button>
                  <button type="button" class="btn ghost sm" id="prfAllPrivBtn">${isBn ? 'সব Private' : 'All Private'}</button>
                </div>
              </aside>
              <div class="prf-editor">
                <div class="prf-panel">
                  <div class="prf-panel-hd">
                    <div>
                      <h3>${esc(curSecMeta.ix + ' · ' + (isBn ? curSecMeta.bn : curSecMeta.en))}</h3>
                      <p>${esc(isBn ? curSecMeta.descBn : curSecMeta.descEn)}</p>
                    </div>
                    <div class="prf-vis-switch" role="group" aria-label="Sector Bulk Visibility">
                      <button type="button" class="is-pub" aria-pressed="${isSecMostlyPublic && pubInCurSec === secFieldKeys.length}" data-vis-sec="${curSecMeta.id}" data-vis-val="public">${isBn ? 'এই সেক্টর Public' : 'Sector Public'}</button>
                      <button type="button" class="is-priv" aria-pressed="${pubInCurSec === 0}" data-vis-sec="${curSecMeta.id}" data-vis-val="private">${isBn ? 'এই সেক্টর Private' : 'Sector Private'}</button>
                    </div>
                  </div>
                  <label class="prf-hide-dir-box${profile.hideFromDirectory ? ' is-hidden' : ''}">
                    <input type="checkbox" id="prfHideDirToggle"${profile.hideFromDirectory ? ' checked' : ''}>
                    <div>
                      <b>${esc(isBn ? 'ব্যাচ ডিরেক্টরি থেকে আমার প্রোফাইল সম্পূর্ণ লুকান' : 'Hide my profile completely from Batch Directory')}</b>
                      <small>${esc(isBn ? 'চালু থাকলে আপনার সকল তথ্য শুধু প্রাইভেট ভল্টে থাকবে এবং ডিরেক্টরিতে কোনো কার্ড দেখাবে না।' : 'Keeps your full vault private while removing your card from Batch Directory.')}</small>
                    </div>
                  </label>
                  ${renderSectorBody(curSecMeta.id, l)}
                  <div class="prf-step-foot">
                    <div>${prevSec ? `<button type="button" class="btn ghost sm" data-prf-sec="${prevSec.id}">← ${esc(isBn ? prevSec.bn : prevSec.en)}</button>` : ''}</div>
                    <div class="frow">
                      <button type="button" class="btn pri sm" id="prfSaveStepBtn"${saving ? ' disabled' : ''}>${saving ? (isBn ? 'সেভ হচ্ছে…' : 'Saving…') : (isBn ? 'সেভ করুন' : 'Save Changes')}</button>
                      ${nextSec ? `<button type="button" class="btn ghost sm" data-prf-sec="${nextSec.id}">${esc(isBn ? nextSec.bn : nextSec.en)} →</button>` : ''}
                    </div>
                  </div>
                </div>
                ${isDirty ? `<div class="prf-float-save">
                  <span>${isBn ? 'অসংরক্ষিত পরিবর্তন রয়েছে' : 'You have unsaved profile changes'}</span>
                  <button type="button" class="btn pri sm" id="prfFloatSaveBtn"${saving ? ' disabled' : ''}>${saving ? (isBn ? 'সেভ হচ্ছে…' : 'Saving…') : (isBn ? 'এখনই সেভ করুন' : 'Save Now')}</button>
                </div>` : ''}
              </div>
            </div>`}
        ${detailProfile ? renderDetailModal(detailProfile, l) : ''}
      </div>`;

      if (activeTab === 'editor' && activeSector === 'signature') {
        bindSignatureCanvas();
      }
    } finally {
      isRendering = false;
      if (needsRerender) {
        needsRerender = false;
        scheduleRender();
      }
    }
  }

  async function handleAccessRequestSubmit() {
    if (reqSubmitting) return;
    const isBn = getLang() === 'bn';
    const fullName = String(document.getElementById('prfReqName')?.value || '').trim();
    const regNumber = String(document.getElementById('prfReqReg')?.value || '').trim();
    const note = String(document.getElementById('prfReqNote')?.value || '').trim();
    if (!fullName) {
      toast(isBn ? 'আপনার পূর্ণ নাম লিখুন' : 'Please enter your full name');
      return;
    }
    if (!regNumber) {
      toast(isBn ? 'SUST রেজিস্ট্রেশন নম্বর লিখুন' : 'Please enter your SUST registration number');
      return;
    }
    if (!window.GEBAuth || typeof window.GEBAuth.submitAccessRequest !== 'function') {
      toast(isBn ? 'অনুরোধ সিস্টেম লোড হচ্ছে…' : 'Approval service is loading…');
      return;
    }
    reqSubmitting = true;
    render();
    try {
      const res = await window.GEBAuth.submitAccessRequest({ fullName, regNumber, note });
      const u = getAuthUser();
      accessState = {
        checked: true,
        allowed: res?.status === 'approved',
        reason: res?.status === 'approved' ? 'allowlisted' : 'denied',
        email: u?.email || '',
        requestStatus: res?.status || 'pending',
        request: {
          uid: u?.uid || '',
          email: u?.email || '',
          fullName,
          regNumber,
          note,
          status: res?.status || 'pending',
        },
      };
      reqEditing = false;
      toast(isBn ? 'অ্যাডমিনের কাছে অনুমোদন অনুরোধ পাঠানো হয়েছে' : 'Approval request sent to Admin');
      if (accessState.allowed) {
        await hydrateFromCloud();
      }
    } catch (err) {
      toast(formatFbErr(err, 'অনুরোধ পাঠানো যায়নি', 'Could not send request'));
    } finally {
      reqSubmitting = false;
      render();
    }
  }

  function bindEvents() {
    const mount = document.getElementById('profileMount');
    if (!mount || mount.dataset.bound) return;
    mount.dataset.bound = '1';

    mount.addEventListener('submit', e => {
      if (e.target && e.target.id === 'prfReqForm') {
        e.preventDefault();
        void handleAccessRequestSubmit();
      }
    });

    mount.addEventListener('click', async e => {
      const gateBtn = e.target.closest('#prfGateSignIn');
      if (gateBtn && !authBusy) {
        if (!window.GEBAuth || typeof window.GEBAuth.signInWithGoogle !== 'function') {
          toast('Google Auth is loading…');
          return;
        }
        authBusy = true; render();
        try {
          await window.GEBAuth.signInWithGoogle();
          toast(getLang() === 'bn' ? 'সফলভাবে Google সাইন-ইন হয়েছে' : 'Signed in with Google');
          await hydrateFromCloud();
        } catch (err) {
          toast(formatFbErr(err, 'Google সাইন-ইন সম্পন্ন হয়নি', 'Sign-in could not complete'));
        } finally {
          authBusy = false; render();
        }
        return;
      }

      if (e.target.closest('#prfReqSubmitBtn')) {
        void handleAccessRequestSubmit();
        return;
      }

      if (e.target.closest('#prfEditReqBtn')) {
        reqEditing = true;
        render();
        return;
      }

      if (e.target.closest('#prfCancelEditReqBtn')) {
        reqEditing = false;
        render();
        return;
      }

      if (e.target.closest('#prfCheckAccessBtn')) {
        await hydrateFromCloud();
        const isBn = getLang() === 'bn';
        if (accessState && accessState.allowed) {
          toast(isBn ? 'অ্যাকাউন্ট অনুমোদিত হয়েছে!' : 'Your account has been approved!');
        } else {
          toast(isBn ? 'এখনো অ্যাডমিন অনুমোদনের অপেক্ষায় আছে' : 'Still waiting for Admin approval');
        }
        return;
      }

      if (e.target.closest('#prfSignOutBtn')) {
        if (window.GEBAuth && typeof window.GEBAuth.signOut === 'function') {
          await window.GEBAuth.signOut();
          if (autoSaveTimer) { clearTimeout(autoSaveTimer); autoSaveTimer = 0; }
          isDirty = false;
          accessState = null;
          reqSubmitting = false;
          reqEditing = false;
          clearDirCache();
          clearProfileBridge();
          dirList = []; dirLoadedOnce = false; dirFromCache = false; dirAccessError = ''; detailProfile = null;
          render();
        }
        return;
      }

      if (e.target.closest('#prfQuickDismissBtn')) {
        quickStartDismissed = true;
        render();
        return;
      }

      if (e.target.closest('#prfQuickSaveBtn')) {
        const qName = document.getElementById('prfQsName')?.value?.trim() || '';
        const qReg = document.getElementById('prfQsReg')?.value?.trim() || '';
        const qBlood = document.getElementById('prfQsBlood')?.value || '';
        const qArea = document.getElementById('prfQsArea')?.value || '';
        if (qName) profile.identity.fullName = qName;
        if (qReg) profile.identity.regNumber = qReg;
        if (qBlood) profile.identity.bloodGroup = qBlood;
        if (qArea) profile.residence.sylhetArea = qArea;
        quickStartDismissed = true;
        saveDraftLocal();
        void saveProfileToCloud(false);
        return;
      }

      if (e.target.closest('#prfSaveBtn') || e.target.closest('#prfSaveStepBtn') || e.target.closest('#prfFloatSaveBtn')) {
        void saveProfileToCloud(false);
        return;
      }

      if (e.target.closest('#prfPreviewBtn')) {
        detailTitlePrefix = getLang() === 'bn' ? 'পাবলিক প্রিভিউ' : 'Public Preview';
        detailProfile = buildPublicPreviewDoc(getAuthUser());
        render();
        return;
      }

      if (e.target.closest('#prfCopyWaBtn')) {
        setVal('contact', 'whatsapp', profile.contact.phone || '');
        render();
        return;
      }

      const vcfBtn = e.target.closest('[data-vcf-uid]');
      if (vcfBtn) {
        const uid = vcfBtn.dataset.vcfUid;
        const targetProfile = (detailProfile && detailProfile.uid === uid ? detailProfile : null) || dirList.find(p => p.uid === uid);
        if (targetProfile) downloadStudentVCard(targetProfile);
        return;
      }

      const quickBloodBtn = e.target.closest('[data-quick-blood]');
      if (quickBloodBtn) {
        const bg = quickBloodBtn.dataset.quickBlood || '';
        dirFilter.blood = dirFilter.blood === bg ? '' : bg;
        render();
        return;
      }

      if (e.target.closest('#dirClearFilters') || e.target.closest('#dirEmptyResetBtn')) {
        dirFilter = { q: '', blood: '', area: '', tuition: '', bus: '', roleFilter: '', readyBloodOnly: false };
        render();
        return;
      }

      if (e.target.closest('#dirQuickReadyBtn')) {
        dirFilter.readyBloodOnly = !dirFilter.readyBloodOnly;
        render();
        return;
      }

      if (e.target.closest('[data-copy-blood-sos]')) {
        copyBloodSosList(getFilteredDirectoryList(), getLang() === 'bn');
        return;
      }

      if (e.target.closest('#dirExportContactsCsv')) {
        exportContactsCsv(getFilteredDirectoryList());
        return;
      }

      const matchBtn = e.target.closest('[data-quick-match]');
      if (matchBtn) {
        const mType = matchBtn.dataset.quickMatch;
        const mVal = matchBtn.dataset.matchVal || '';
        dirFilter = { q: '', blood: '', area: '', tuition: '', bus: '', roleFilter: '', readyBloodOnly: false };
        if (mType === 'area') dirFilter.area = mVal;
        else if (mType === 'blood') dirFilter.blood = mVal;
        else if (mType === 'bus') dirFilter.bus = mVal;
        else dirFilter.q = mVal;
        dirSubTab = 'cards';
        render();
        return;
      }

      const presetBtn = e.target.closest('[data-privacy-preset]');
      if (presetBtn) {
        applyPrivacyPreset(presetBtn.dataset.privacyPreset);
        return;
      }

      if (e.target.closest('#prfAllPubBtn')) {
        SECTORS.forEach(s => setSectorVisAll(s.id, 'public'));
        return;
      }

      if (e.target.closest('#prfAllPrivBtn')) {
        SECTORS.forEach(s => setSectorVisAll(s.id, 'private'));
        return;
      }

      if (e.target.closest('#dirReadyBloodToggle')) {
        dirFilter.readyBloodOnly = !dirFilter.readyBloodOnly;
        render();
        return;
      }

      if (e.target.closest('#dirExportJerseyCsv')) {
        exportJerseyCsv(dirList);
        return;
      }

      const radarAreaBtn = e.target.closest('[data-radar-area]');
      if (radarAreaBtn) {
        dirFilter.area = radarAreaBtn.dataset.radarArea || '';
        dirSubTab = 'residence';
        render();
        return;
      }

      const radarBloodBtn = e.target.closest('[data-radar-blood]');
      if (radarBloodBtn) {
        dirFilter.blood = radarBloodBtn.dataset.radarBlood || '';
        dirSubTab = 'blood_bday';
        render();
        return;
      }

      const fvisBtn = e.target.closest('[data-fvis-sec]');
      if (fvisBtn) {
        e.preventDefault();
        toggleFieldVis(fvisBtn.dataset.fvisSec, fvisBtn.dataset.fvisKey);
        return;
      }

      const tabBtn = e.target.closest('[data-prf-tab]');
      if (tabBtn) {
        activeTab = tabBtn.dataset.prfTab;
        render();
        if (activeTab === 'directory') void refreshDirectory(false);
        return;
      }

      const subTabBtn = e.target.closest('[data-dir-subtab]');
      if (subTabBtn) {
        dirSubTab = subTabBtn.dataset.dirSubtab;
        render();
        return;
      }

      const secBtn = e.target.closest('[data-prf-sec]');
      if (secBtn) {
        activeSector = secBtn.dataset.prfSec;
        render();
        return;
      }

      const visBtn = e.target.closest('[data-vis-sec]');
      if (visBtn) {
        setSectorVisAll(visBtn.dataset.visSec, visBtn.dataset.visVal);
        return;
      }

      const togBtn = e.target.closest('[data-toggle-sec]');
      if (togBtn) {
        toggleArrayVal(togBtn.dataset.toggleSec, togBtn.dataset.toggleKey, togBtn.dataset.toggleVal, togBtn.dataset.toggleExcl || '');
        return;
      }

      const addBtn = e.target.closest('[data-custom-add]');
      if (addBtn) {
        const [sec, key] = addBtn.dataset.customAdd.split(':');
        const input = mount.querySelector(`[data-custom-in="${sec}:${key}"]`);
        const val = input ? input.value.trim() : '';
        if (val) toggleArrayVal(sec, key, val, key === 'esports' ? "None / Don't Play" : '');
        return;
      }

      const tierBtn = e.target.closest('[data-tier-sec]');
      if (tierBtn) {
        const { tierSec, tierMap, tierItem, tierVal } = tierBtn.dataset;
        if (!profile[tierSec][tierMap]) profile[tierSec][tierMap] = {};
        profile[tierSec][tierMap][tierItem] = tierVal;
        saveDraftLocal(); markDirtyAndAutoSync(); render();
        return;
      }

      if (e.target.closest('#prfAddExtraLink')) {
        if (!Array.isArray(profile.sports.extraLinks)) profile.sports.extraLinks = [];
        profile.sports.extraLinks.push({ label: '', url: '' });
        saveDraftLocal(); markDirtyAndAutoSync(); render();
        return;
      }

      const delLinkBtn = e.target.closest('[data-xlink-del]');
      if (delLinkBtn) {
        const idx = Number(delLinkBtn.dataset.xlinkDel);
        if (Array.isArray(profile.sports.extraLinks)) {
          profile.sports.extraLinks.splice(idx, 1);
          saveDraftLocal(); markDirtyAndAutoSync(); render();
        }
        return;
      }

      if (e.target.closest('#dirRefreshBtn')) {
        void refreshDirectory(true);
        return;
      }

      const viewBtn = e.target.closest('[data-view-profile]');
      if (viewBtn) {
        const uid = viewBtn.dataset.viewProfile;
        detailTitlePrefix = '';
        detailProfile = dirList.find(p => p.uid === uid) || null;
        render();
        return;
      }

      if (e.target.closest('#prfModalClose') || e.target.id === 'prfModalBg') {
        detailProfile = null;
        detailTitlePrefix = '';
        render();
      }
    });

    mount.addEventListener('input', e => {
      const t = e.target;
      if (t.id === 'prfSecSearch') {
        fieldSearch = t.value;
        const navList = document.getElementById('prfSecNavList');
        if (navList) navList.innerHTML = renderSectorNavHtml(getLang() === 'bn');
        else scheduleRender();
        return;
      }
      if (t.id === 'dirSearchIn') {
        dirFilter.q = t.value;
        const slot = document.getElementById('dirResultsSlot');
        if (slot) slot.innerHTML = renderDirectoryResultsHtml(getLang() === 'bn');
        else scheduleRender();
        return;
      }
      if (t.dataset.xlinkIdx != null) {
        const idx = Number(t.dataset.xlinkIdx);
        const prop = t.dataset.xlinkProp;
        if (!Array.isArray(profile.sports.extraLinks)) profile.sports.extraLinks = [];
        if (!profile.sports.extraLinks[idx]) profile.sports.extraLinks[idx] = { label: '', url: '' };
        profile.sports.extraLinks[idx][prop] = t.value;
        saveDraftLocal();
        markDirtyAndAutoSync();
        return;
      }
      const sec = t.dataset.sec;
      const key = t.dataset.key;
      if (sec && key) {
        setVal(sec, key, t.value);
        if (sec === 'identity' && key === 'totalBloodDonations') {
          const slot = document.getElementById('prfLastDonSlot');
          if (slot) {
            const isBn = getLang() === 'bn';
            const showLast = Number(t.value) > 0;
            const hasLast = slot.children.length > 0;
            if (showLast !== hasLast) {
              slot.innerHTML = showLast
                ? txtInput('identity', 'lastBloodDonation', isBn ? 'সর্বশেষ রক্তদানের তারিখ' : 'Last Blood Donation Date', { type: 'date', note: isBn ? '৯০ দিনের মেডিকেল কুলডাউন অটো হিসাব হয়' : 'Auto-calculates 90-day medical cooldown' })
                : '';
            }
          }
        }
        if (sec === 'identity' && key === 'dob') {
          const info = calcAgeAndZodiac(t.value);
          const isBn = getLang() === 'bn';
          const ageEl = document.getElementById('prfAgeOut');
          const zodEl = document.getElementById('prfZodiacOut');
          if (ageEl) ageEl.textContent = isBn ? info.ageBn : info.ageEn;
          if (zodEl) zodEl.textContent = isBn ? info.zodiacBn : info.zodiacEn;
        }
      }
    });

    mount.addEventListener('toggle', e => {
      const det = e.target;
      if (det && det.dataset && det.dataset.panelKey) {
        if (det.open) openPanels.add(det.dataset.panelKey);
        else openPanels.delete(det.dataset.panelKey);
      }
    }, true);

    mount.addEventListener('change', e => {
      const t = e.target;
      if (t.id === 'prfHideDirToggle') {
        profile.hideFromDirectory = Boolean(t.checked);
        saveDraftLocal();
        markDirtyAndAutoSync();
        scheduleRender();
        return;
      }
      if (t.id === 'dirAreaSel') { dirFilter.area = t.value; scheduleRender(); return; }
      if (t.id === 'dirBloodSel') { dirFilter.blood = t.value; scheduleRender(); return; }
      if (t.id === 'dirTuitionSel') { dirFilter.tuition = t.value; scheduleRender(); return; }
      if (t.id === 'dirBusSel') { dirFilter.bus = t.value; scheduleRender(); return; }
      if (t.id === 'dirRoleSel') { dirFilter.roleFilter = t.value; scheduleRender(); return; }
      if (t.id === 'dirSortSel') { dirSort = t.value || 'serial'; scheduleRender(); return; }
      const sec = t.dataset.sec;
      if (sec && t.dataset.key) {
        setVal(sec, t.dataset.key, t.value);
        if (t.tagName === 'SELECT') {
          scheduleRender();
        }
      }
    });
  }

  window.GEBReady = window.GEBReady || [];
  window.GEBReady.push(() => {
    bindEvents();
    const u = getAuthUser();
    if (u) void hydrateFromCloud();
    else render();
  });

  window.addEventListener('geb:auth-change', () => {
    const u = getAuthUser();
    if (u) {
      accessState = null;
      reqEditing = false;
      void hydrateFromCloud();
    } else {
      if (autoSaveTimer) { clearTimeout(autoSaveTimer); autoSaveTimer = 0; }
      isDirty = false;
      quickStartDismissed = false;
      accessState = null;
      reqSubmitting = false;
      reqEditing = false;
      clearDirCache();
      clearProfileBridge();
      profile = createDefaultProfile(null);
      dirList = [];
      dirLoadedOnce = false;
      dirFromCache = false;
      dirAccessError = '';
      detailProfile = null;
      detailTitlePrefix = '';
      render();
    }
  });

  window.addEventListener('geb:lang-change', () => render());
})();
