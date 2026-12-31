import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeResumeText } from '../src/lib/atsScorer.ts';

test('scores a well-structured, metric-driven resume >= 75', () => {
  const strongResume = `
    Aarav Mehta
    aarav.mehta@example.com | +91 9876543210 | Bengaluru, India | linkedin.com/in/aaravmehta

    PROFESSIONAL SUMMARY
    Backend Engineer with 4+ years of experience building scalable APIs and distributed systems.

    EXPERIENCE
    Software Engineer — CloudScale India (2022 - Present)
    - Engineered high-throughput REST APIs serving 50,000+ daily active users with 99.95% uptime.
    - Reduced database query latency by 42% using PostgreSQL indexing and Redis caching.
    - Automated CI/CD deployment pipelines, cutting release cycles from 3 hours to 15 minutes.
    - Mentored 4 junior developers and led weekly architecture reviews.

    PROJECTS
    - Built a real-time analytics pipeline processing 1M+ events per day using Node.js and Kafka.

    EDUCATION
    B.Tech in Computer Science — NIT Trichy (2018 - 2022)

    SKILLS
    TypeScript, Node.js, Python, PostgreSQL, Redis, Docker, Kubernetes, AWS, CI/CD, REST APIs
  `;

  const result = analyzeResumeText(strongResume);
  assert.ok(result.totalScore >= 75, `Expected >= 75, got ${result.totalScore}`);
  assert.equal(result.needsProfessionalHelp, false);
  assert.ok(result.strengths.length >= 2);
});

test('flags weak/short resume and enables professional help CTA', () => {
  const weakResume = `
    Rohan
    Looking for a good job in IT company.
    Worked on some projects in college.
  `;

  const result = analyzeResumeText(weakResume);
  assert.ok(result.totalScore < 50, `Expected < 50, got ${result.totalScore}`);
  assert.equal(result.needsProfessionalHelp, true);
  assert.ok(result.improvements.length >= 3);
});

test('computes JD keyword match when target job description is provided', () => {
  const resume = `
    Priya Nair
    priya@example.com | +91 9811122233 | Mumbai, India | linkedin.com/in/priyanair
    SUMMARY
    Data Analyst experienced in SQL, Python, Power BI, and Excel dashboards.
    EXPERIENCE
    - Analyzed 200k+ customer records using SQL and Python to improve retention by 18%.
    - Built executive Power BI dashboards for 12 stakeholders.
    EDUCATION
    B.Sc Statistics, Mumbai University
    SKILLS
    SQL, Python, Power BI, Excel, Tableau, Data Cleaning
  `;

  const jd = 'We are hiring a Data Analyst with strong SQL, Python, Power BI, and Snowflake experience.';
  const result = analyzeResumeText(resume, jd);

  assert.ok(result.jdAnalysis, 'Expected jdAnalysis to be present');
  assert.ok(result.jdAnalysis.matchedKeywords.includes('sql'));
  assert.ok(result.jdAnalysis.matchedKeywords.includes('python'));
  assert.ok(result.jdAnalysis.missingKeywords.includes('snowflake'));
});
