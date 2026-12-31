/** Everything the page says about the work. Edit the wording here. */
export const EMAIL = 'ansh02shiv@gmail.com'
export const LINKEDIN = 'https://www.linkedin.com/in/shivansh-pathak-737515204/'
export const GITHUB = 'https://github.com/Codeansh'

/** `title` is one or two short sentences, each on its own line. `line` gives the problem, the decision and the outcome. */
export type Step = { id: string; name: string; title: string[]; line: string; result?: [string, string]; tech: string }

/** data-shape on each section picks the arrangement of rows behind it (see scene/shapes.ts). */
export const systems: Step[] = [
  {
    id: 'scheduler',
    name: 'Report scheduler',
    title: ['3,500 reports a month.', 'Nobody presses run.'],
    line: 'The pipeline underneath only knew how to repeat. I taught it to pause, resume, extend and run just once, and to try again by itself when a job fails. I designed it, and I own it.',
    result: ['100', 'people use it, for reports of up to 10 million rows'],
    tech: 'Django, Django Q, Airflow, AWS Lambda',
  },
  {
    id: 'autocomplete',
    name: 'Filter autocomplete',
    title: ['Millions of values.', 'Zero table scans.'],
    line: 'A dropdown that long is only useful if it keeps up with your typing. I gave every column its own sorted partition, so a search opens at the right letters and skips everything else.',
    result: ['Milliseconds', 'per search'],
    tech: 'DynamoDB, Airflow, Databricks',
  },
  {
    id: 'previews',
    name: 'Query previews',
    title: ['Look before you load', '10 million rows.'],
    line: 'Nobody should generate a huge report just to learn the query was wrong. I built previews that show 1,000 rows at a time, then cached them so checking is quick.',
    result: ['Half', 'the loading time'],
    tech: 'Databricks, query caching, JDBC',
  },
  {
    id: 'data-grid',
    name: 'Data grid',
    title: ['The fastest query is the one', 'you never send.'],
    line: 'This grid was asking the database too many questions. I cut the queries behind each request, reworked the joins and added the right indexes. Same search, same sorting, same KPIs.',
    result: ['Half', 'the query time'],
    tech: 'Spring Boot, JDBC, Apache Solr',
  },
  {
    id: 'bulk-upload',
    name: 'Bulk upload',
    title: ['2,000 rows in.', 'Only clean ones through.'],
    line: 'Uploads never touch the live table directly. They wait in a preview table while every row is checked, and users see exactly which ones to fix. Bad data has no way in.',
    tech: 'Spring Boot, SQL, config-driven templates',
  },
]

export const projects: Step[] = [
  {
    id: 'docs-qa',
    name: 'Docs Q&A API, in progress',
    title: ['An AI that has to', 'show its sources.'],
    line: 'An answer you can’t check isn’t much of an answer. This one searches technical docs by meaning, writes a reply, and cites the passage it came from.',
    tech: 'Python, FastAPI, PostgreSQL, pgvector, LLM API, Docker',
  },
  {
    id: 'auctionize',
    name: 'Auctionize',
    title: ['Going once, going twice,', 'in real time.'],
    line: 'A live auction app split in two. One service knows who you are, the other runs the bidding, and each lives in its own container.',
    tech: 'Python, Flask, MongoDB, JWT, Docker',
  },
]

export const skills = [
  ['Languages', 'Python, Java, SQL, JavaScript, C++'],
  ['Backend', 'Django, Django REST Framework, Flask, FastAPI, Django Q, Spring Boot, REST APIs'],
  ['Databases and search', 'PostgreSQL, MySQL, DynamoDB, MongoDB, Apache Solr'],
  ['Cloud and data', 'AWS Lambda, Apache Airflow, Databricks, JDBC'],
  ['AI and LLM', 'LLM API integration, RAG, embeddings, vector search (pgvector), prompt engineering'],
  ['Tools', 'Docker, Jenkins, CI/CD, Azure DevOps, Git and GitHub, Postman, Linux'],
]

export const record = [
  ['1,000+', 'algorithm and data structure problems solved on LeetCode, GFG, HackerRank and CodeChef'],
  ['Rank 133', 'of 5,000+ in CodeChef Starters 90 (Div 3), and a 5-star HackerRank rating'],
  ['Top 238', 'of 1,500+ open source contributors in GirlScript Summer of Code 2023, with 5 pull requests merged'],
  ['8.05', 'CGPA, B.Tech in Electronics and Communication, IET Lucknow, 2024'],
]

export const PITCH = 'When a backend does its job, nobody notices. Here are five of mine, so you can.'
