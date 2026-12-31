/** Everything the page says about the work. Edit the wording here. */
export const EMAIL = 'ansh02shiv@gmail.com'
export const LINKEDIN = 'https://www.linkedin.com/in/shivansh-pathak-737515204/'
export const GITHUB = 'https://github.com/Codeansh'
/** A copy without the phone number, because anything here is public. */
export const RESUME = '/Shivansh-Pathak-Resume.pdf'

/** `title` is one or two short sentences, each on its own line. `line` gives the problem, the decision and the outcome. */
export type Step = {
  id: string; name: string; title: string[]; line: string; result?: [string, string]; tech: string
  /** More words the search should find it by. */
  also: string[]
  how: How
}
/** The back of each demo card: the parts in order, what each one does, and the decision that mattered. */
export type How = { steps: [string, string][]; why: string }

/** data-shape on each section picks the arrangement of rows behind it (see scene/shapes.ts). */
export const systems: Step[] = [
  {
    id: 'scheduler',
    name: 'Report scheduler',
    title: ['3,500 reports a month.', 'Nobody presses run.'],
    line: 'The pipeline underneath only knew how to repeat. I taught it to pause, resume, extend and run just once, and to try again by itself when a job fails. I designed it, and I own it.',
    result: ['100', 'people use it, for reports of up to 10 million rows'],
    tech: 'Django, Django Q, Airflow, AWS Lambda',
    also: ['Python', 'cron', 'automatic retries', 'background tasks'],
    how: {
      steps: [
        ['Django', 'Saves the schedule and turns it into a cron rule'],
        ['Django Q', 'Background tasks start, pause and stop the job'],
        ['Airflow and Lambda', 'Generate the report, away from the app'],
        ['Run status', 'Saved for every run, and failed jobs try again'],
      ],
      why: 'Tasks are kept in the database, so they aren’t lost.',
    },
  },
  {
    id: 'autocomplete',
    name: 'Filter autocomplete',
    title: ['Millions of values.', 'Zero table scans.'],
    line: 'A dropdown that long is only useful if it keeps up with your typing. I gave every column its own sorted partition, so a search opens at the right letters and skips everything else.',
    result: ['Milliseconds', 'per search'],
    tech: 'DynamoDB, Airflow, Databricks',
    also: ['NoSQL', 'prefix search', 'ingestion pipeline'],
    how: {
      steps: [
        ['Databricks', 'Exports the values, with a file that lists them'],
        ['Airflow', 'Loads them, then refreshes them every week'],
        ['DynamoDB', 'One partition per column, values sorted inside'],
        ['Search', 'Reads only the values that start with your letters'],
      ],
      why: 'The sort order does the searching, so nothing is scanned.',
    },
  },
  {
    id: 'previews',
    name: 'Query previews',
    title: ['Look before you load', '10 million rows.'],
    line: 'Nobody should generate a huge report just to learn the query was wrong. I built previews that show 1,000 rows at a time, then cached them so checking is quick.',
    result: ['Half', 'the loading time'],
    tech: 'Databricks, query caching, JDBC',
    also: ['REST APIs', 'pagination', 'SQL'],
    how: {
      steps: [
        ['Your query', 'Built by the user inside the app'],
        ['Cache', 'Asked before? The saved result comes back'],
        ['Databricks', 'Runs new queries, sent back 1,000 rows at a time'],
        ['JDBC download', 'Saves the preview straight to your computer'],
      ],
      why: 'Airflow and Lambda are kept for the really big reports.',
    },
  },
  {
    id: 'data-grid',
    name: 'Data grid',
    title: ['The fastest query is the one', 'you never send.'],
    line: 'This grid was asking the database too many questions. I cut the queries behind each request, reworked the joins and added the right indexes. Same search, same sorting, same KPIs.',
    result: ['Half', 'the query time'],
    tech: 'Spring Boot, JDBC, Apache Solr',
    also: ['Java', 'SQL', 'REST APIs', 'indexing', 'joins'],
    how: {
      steps: [
        ['The grid', 'Asks for a search, a sort or a KPI'],
        ['Apache Solr', 'Powers the filters that work across everything'],
        ['Spring Boot', 'Sends fewer queries for each request'],
        ['Database', 'Better joins and the right indexes do the rest'],
      ],
      why: 'Sorting and KPIs run on the server, not in the browser.',
    },
  },
  {
    id: 'bulk-upload',
    name: 'Bulk upload',
    title: ['2,000 rows in.', 'Only clean ones through.'],
    line: 'Uploads never touch the live table directly. They wait in a preview table while every row is checked, and users see exactly which ones to fix. Bad data has no way in.',
    tech: 'Spring Boot, SQL, config-driven templates',
    also: ['Java', 'REST APIs', 'validation', 'Excel'],
    how: {
      steps: [
        ['Upload', 'The whole file lands in a preview table'],
        ['Database function', 'Checks every row'],
        ['Error list', 'Shows what is wrong, row by row'],
        ['Batch save', 'Moves only the clean rows to the live table'],
      ],
      why: 'Two steps, so bad rows never touch live data.',
    },
  },
]

export const projects: Step[] = [
  {
    id: 'docs-qa',
    name: 'Docs Q&A API, in progress',
    title: ['An AI that has to', 'show its sources.'],
    line: 'An answer you can’t check isn’t much of an answer. This one searches technical docs by meaning, writes a reply, and cites the passage it came from.',
    tech: 'Python, FastAPI, PostgreSQL, pgvector, LLM API, Docker',
    also: ['JWT', 'RAG', 'embeddings', 'AI'],
    how: {
      steps: [
        ['Documents', 'Turned into embeddings, passage by passage'],
        ['PostgreSQL, pgvector', 'Finds the passages closest in meaning'],
        ['LLM API', 'Writes an answer from those passages'],
        ['FastAPI', 'Returns it with sources, behind a JWT login'],
      ],
      why: 'Still being built. This is the design I’m working to.',
    },
  },
  {
    id: 'auctionize',
    name: 'Auctionize',
    title: ['Going once, going twice,', 'in real time.'],
    line: 'A live auction app split in two. One service knows who you are, the other runs the bidding, and each lives in its own container.',
    tech: 'Python, Flask, MongoDB, JWT, Docker',
    also: ['microservices', 'REST APIs', 'roles'],
    how: {
      steps: [
        ['Auth service', 'Checks who you are and gives you a token'],
        ['JWT', 'Carries your role from one service to the other'],
        ['Auction service', 'Runs the bidding, and what admins can control'],
        ['Docker', 'Keeps each service in its own container'],
      ],
      why: 'Signing in and bidding are separate, so neither gets in the other’s way.',
    },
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
