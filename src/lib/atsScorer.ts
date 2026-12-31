export interface CategoryScore {
  id: 'formatting' | 'contact' | 'sections' | 'impact' | 'keywords';
  name: string;
  score: number;
  maxScore: number;
  summary: string;
}

export interface JDAnalysis {
  matchedKeywords: string[];
  missingKeywords: string[];
  matchPercentage: number;
}

export interface ATSAnalysisResult {
  totalScore: number;
  gradeLabel: 'Strong ATS Readiness' | 'Good Foundation' | 'Needs Optimization' | 'High Parsing Risk';
  wordCount: number;
  pageCount: number;
  categories: CategoryScore[];
  strengths: string[];
  improvements: string[];
  jdAnalysis?: JDAnalysis;
  needsProfessionalHelp: boolean;
}

export interface ParseMeta {
  pageCount?: number;
  fileType?: 'pdf' | 'docx';
  hasColumnRisk?: boolean;
}

const ACTION_VERBS = [
  'accelerated', 'achieved', 'administered', 'analyzed', 'architected', 'automated',
  'built', 'collaborated', 'completed', 'conducted', 'consolidated', 'coordinated',
  'created', 'decreased', 'delivered', 'designed', 'developed', 'directed',
  'drove', 'engineered', 'enhanced', 'established', 'evaluated', 'executed',
  'expanded', 'facilitated', 'generated', 'grew', 'implemented', 'improved',
  'increased', 'initiated', 'integrated', 'launched', 'led', 'managed',
  'mentored', 'migrated', 'optimized', 'orchestrated', 'organized', 'oversaw',
  'partnered', 'planned', 'prepared', 'produced', 'programmed', 'reduced',
  'redesigned', 'refactored', 'resolved', 'revamped', 'scaled', 'shipped',
  'spearheaded', 'standardized', 'streamlined', 'supervised', 'supported', 'trained',
];

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'have',
  'in', 'is', 'it', 'its', 'of', 'on', 'or', 'that', 'the', 'to', 'was', 'were',
  'will', 'with', 'you', 'your', 'our', 'we', 'this', 'they', 'their', 'can',
  'should', 'would', 'could', 'about', 'above', 'across', 'after', 'all', 'also',
  'any', 'apply', 'based', 'between', 'both', 'but', 'candidate', 'company',
  'day', 'days', 'description', 'duties', 'each', 'etc', 'experience', 'good',
  'great', 'help', 'high', 'including', 'into', 'job', 'knowledge', 'looking',
  'make', 'may', 'more', 'most', 'must', 'need', 'new', 'not', 'only', 'other',
  'over', 'per', 'plus', 'position', 'preferred', 'qualifications', 'related',
  'required', 'requirements', 'responsibilities', 'role', 'seeking', 'skills',
  'strong', 'such', 'team', 'than', 'through', 'time', 'under', 'up', 'use',
  'using', 'very', 'well', 'what', 'when', 'where', 'which', 'while', 'who',
  'work', 'working', 'year', 'years', 'ability', 'excellent', 'minimum',
]);

function normalizeText(text: string): string {
  return text.replace(/\r\n/g, '\n').replace(/\u00a0/g, ' ').trim();
}

function extractKeywordsFromJD(jd: string): string[] {
  const cleaned = jd
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s/-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^[./-]+|[./-]+$/g, ''))
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w) && !/^\d+$/.test(w));

  const freq = new Map<string, number>();
  for (const token of cleaned) {
    freq.set(token, (freq.get(token) ?? 0) + 1);
  }

  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .map(([word]) => word)
    .slice(0, 28);
}

export function analyzeResumeText(
  rawText: string,
  jobDescription = '',
  meta: ParseMeta = {}
): ATSAnalysisResult {
  const text = normalizeText(rawText);
  const lower = text.toLowerCase();
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const pageCount = meta.pageCount ?? Math.max(1, Math.round(wordCount / 450));

  const strengths: string[] = [];
  const improvements: string[] = [];

  // 1. Text Extraction & Formatting (20 pts)
  let formattingScore = 0;
  if (wordCount >= 250 && wordCount <= 1050) {
    formattingScore += 10;
    strengths.push(`Balanced resume length (${wordCount} words), ideal for recruiter and ATS scanning.`);
  } else if (wordCount >= 150 && wordCount <= 1400) {
    formattingScore += 6;
    improvements.push(
      wordCount < 250
        ? `Resume is quite brief (${wordCount} words). Expand project and role details to 350–750 words.`
        : `Resume is dense (${wordCount} words). Trim older or repetitive bullets to stay concise.`
    );
  } else {
    formattingScore += 2;
    improvements.push(
      wordCount < 150
        ? 'Very little readable text detected. Ensure content is not embedded in images or graphics.'
        : 'Resume exceeds recommended length. Condense into a focused 1–2 page layout.'
    );
  }

  const nonAsciiRatio = (text.match(/[^\x20-\x7E\n\t•–—₹]/g)?.length ?? 0) / Math.max(1, text.length);
  if (nonAsciiRatio < 0.03) {
    formattingScore += 5;
  } else {
    formattingScore += 2;
    improvements.push('Unusual special characters or symbols detected; stick to standard bullets and plain typography.');
  }

  if (!meta.hasColumnRisk) {
    formattingScore += 5;
    strengths.push('Clean linear text flow with low multi-column parsing risk.');
  } else {
    formattingScore += 1;
    improvements.push('Multi-column or table-heavy layout detected, which can scramble reading order in older ATS parsers.');
  }

  // 2. Contact Information Completeness (10 pts)
  let contactScore = 0;
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
  const hasPhone = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,5}/.test(text);
  const hasLink = /(linkedin\.com|github\.com|behance\.net|portfolio|https?:\/\/)/i.test(text);
  const hasLocation = /(india|bengaluru|bangalore|hyderabad|mumbai|delhi|pune|chennai|kolkata|noida|gurgaon|gurugram|tx|ny|ca|uk|remote|,\s*[a-z]{2,})/i.test(text);

  if (hasEmail) contactScore += 3;
  else improvements.push('Add a professional email address in the main header (avoid placing it inside an image or header box).');

  if (hasPhone) contactScore += 3;
  else improvements.push('Include a reachable phone number with country/area code.');

  if (hasLink) contactScore += 2;
  else improvements.push('Add a clickable LinkedIn, GitHub, or personal portfolio URL.');

  if (hasLocation) contactScore += 2;
  else improvements.push('Include your city/location so location-filtered ATS searches can match you.');

  if (contactScore >= 8) {
    strengths.push('Contact header includes essential reachable details (email, phone, and profile/location).');
  }

  // 3. Standard Resume Sections (20 pts)
  let sectionsScore = 0;
  const hasSummary = /(professional summary|summary|career objective|objective|profile|about me)/i.test(lower);
  const hasExperience = /(experience|work history|employment|internship|internships|career history)/i.test(lower);
  const hasEducation = /(education|academic|qualification|degree|university|b\.tech|b\.e|mba|bachelor|master)/i.test(lower);
  const hasSkills = /(skills|technical skills|core competencies|technologies|software skill|tools)/i.test(lower);
  const hasProjectsOrCerts = /(projects|certifications|certificates|achievements|awards)/i.test(lower);

  if (hasSummary) sectionsScore += 3;
  else improvements.push('Add a concise 2–3 line Professional Summary tailored to your target role.');

  if (hasExperience) sectionsScore += 6;
  else improvements.push('Use a standard "Experience" or "Work Experience" heading (or "Internships & Projects" for freshers).');

  if (hasEducation) sectionsScore += 5;
  else improvements.push('Include a clearly labelled "Education" section with degree, institution, and graduation year.');

  if (hasSkills) sectionsScore += 4;
  else improvements.push('Add a dedicated "Skills" or "Technical Skills" section for rapid ATS keyword indexing.');

  if (hasProjectsOrCerts) sectionsScore += 2;

  if (sectionsScore >= 16) {
    strengths.push('Uses standard, ATS-recognizable section headings.');
  }

  // 4. Experience & Impact Bullets (25 pts)
  let impactScore = 0;
  const bulletLines = lines.filter((l) => /^([•\-*▪◦‣]|\d+\.)\s+/.test(l) || (l.length > 35 && l.length < 220));
  if (bulletLines.length >= 8) {
    impactScore += 6;
  } else if (bulletLines.length >= 4) {
    impactScore += 4;
    improvements.push('Break dense paragraphs into crisp bullet points (3–5 bullets per role or project).');
  } else {
    impactScore += 1;
    improvements.push('Convert narrative paragraphs into scannable bullet points starting with action verbs.');
  }

  const matchedVerbs = ACTION_VERBS.filter((verb) => new RegExp(`\\b${verb}\\b`, 'i').test(lower));
  if (matchedVerbs.length >= 6) {
    impactScore += 9;
    strengths.push(`Strong action-oriented phrasing (${matchedVerbs.slice(0, 4).join(', ')}).`);
  } else if (matchedVerbs.length >= 3) {
    impactScore += 6;
    improvements.push('Start more bullets with strong action verbs (e.g., Engineered, Led, Reduced, Automated).');
  } else {
    impactScore += 2;
    improvements.push('Replace passive phrasing ("Responsible for...") with strong action verbs.');
  }

  const metricMatches = text.match(/(\d+(?:\.\d+)?%|\₹\s?\d+[\d,]*|\$\s?\d+[\d,]*|\b\d+\+|\b\d+x\b|\b\d+\s?(?:months?|years?|clients?|users?|projects?|lakhs?|crores?|k|m)\b)/gi) ?? [];
  if (metricMatches.length >= 5) {
    impactScore += 10;
    strengths.push(`Includes ${metricMatches.length} quantifiable impact metrics/numbers that prove results.`);
  } else if (metricMatches.length >= 2) {
    impactScore += 6;
    improvements.push('Add more measurable outcomes (%, ₹/$, time saved, team size, or volume handled) to your bullets.');
  } else {
    impactScore += 1;
    improvements.push('Quantify your achievements with numbers, percentages, or scale indicators to stand out.');
  }

  // 5. Skills & Keyword Alignment (25 pts)
  let keywordsScore = 0;
  let jdAnalysis: JDAnalysis | undefined;
  const trimmedJD = jobDescription.trim();

  if (trimmedJD.length >= 20) {
    const jdKeywords = extractKeywordsFromJD(trimmedJD);
    const matchedKeywords: string[] = [];
    const missingKeywords: string[] = [];

    for (const kw of jdKeywords) {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
      if (regex.test(lower)) {
        matchedKeywords.push(kw);
      } else {
        missingKeywords.push(kw);
      }
    }

    const totalKw = Math.max(1, jdKeywords.length);
    const matchPercentage = Math.round((matchedKeywords.length / totalKw) * 100);
    keywordsScore = Math.min(25, Math.round((matchPercentage / 100) * 25));

    jdAnalysis = {
      matchedKeywords: matchedKeywords.slice(0, 14),
      missingKeywords: missingKeywords.slice(0, 14),
      matchPercentage,
    };

    if (matchPercentage >= 65) {
      strengths.push(`Strong alignment (${matchPercentage}%) with the target job description keywords.`);
    } else {
      improvements.push(
        `Matched ${matchPercentage}% of key terms from the target job description. Incorporate missing relevant skills naturally.`
      );
    }
  } else {
    // General skills readiness when no JD is supplied
    const skillSeparators = (text.match(/[,|•/]/g) ?? []).length;
    if (hasSkills && skillSeparators >= 8 && wordCount >= 220) {
      keywordsScore = 20;
      strengths.push('Well-structured skills inventory. Paste a target job description for exact keyword matching.');
    } else if (hasSkills && skillSeparators >= 4) {
      keywordsScore = 14;
      improvements.push('Expand your skills section with specific tools, frameworks, and domain competencies.');
    } else {
      keywordsScore = 7;
      improvements.push('Group your core tools and competencies into a comma- or bullet-separated Skills section.');
    }
  }

  const totalScore = Math.min(
    100,
    Math.max(0, formattingScore + contactScore + sectionsScore + impactScore + keywordsScore)
  );

  let gradeLabel: ATSAnalysisResult['gradeLabel'] = 'High Parsing Risk';
  if (totalScore >= 80) gradeLabel = 'Strong ATS Readiness';
  else if (totalScore >= 65) gradeLabel = 'Good Foundation';
  else if (totalScore >= 45) gradeLabel = 'Needs Optimization';

  return {
    totalScore,
    gradeLabel,
    wordCount,
    pageCount,
    categories: [
      {
        id: 'formatting',
        name: 'Text Extraction & Formatting',
        score: formattingScore,
        maxScore: 20,
        summary: `${wordCount} words across ~${pageCount} page(s)`,
      },
      {
        id: 'contact',
        name: 'Contact Information',
        score: contactScore,
        maxScore: 10,
        summary: `${[hasEmail && 'Email', hasPhone && 'Phone', hasLink && 'Links', hasLocation && 'Location'].filter(Boolean).length}/4 essentials found`,
      },
      {
        id: 'sections',
        name: 'Standard Resume Sections',
        score: sectionsScore,
        maxScore: 20,
        summary: `${[hasSummary, hasExperience, hasEducation, hasSkills, hasProjectsOrCerts].filter(Boolean).length}/5 core sections detected`,
      },
      {
        id: 'impact',
        name: 'Experience & Impact Bullets',
        score: impactScore,
        maxScore: 25,
        summary: `${matchedVerbs.length} action verbs, ${metricMatches.length} quantified metrics`,
      },
      {
        id: 'keywords',
        name: trimmedJD.length >= 20 ? 'Target JD Keyword Match' : 'Skills Presentation',
        score: keywordsScore,
        maxScore: 25,
        summary: jdAnalysis
          ? `${jdAnalysis.matchPercentage}% match with pasted job description`
          : 'General skills clarity (paste a JD for exact match)',
      },
    ],
    strengths: strengths.slice(0, 5),
    improvements: improvements.slice(0, 6),
    jdAnalysis,
    needsProfessionalHelp: totalScore < 75,
  };
}
