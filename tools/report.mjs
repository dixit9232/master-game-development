import fs from 'node:fs'
import assert from 'node:assert/strict'

const read=file=>JSON.parse(fs.readFileSync(file))
const research=read('tools/popularity.json')
const additions=read('tools/expansion.json')
const home='skills/master-game-development'
const catalog=read(home+'/catalog.json')
const sources=Object.entries(research.sources)
const fmt=n=>n==null?'—':n.toLocaleString('en-US')
const downloads=sources.filter(([,m])=>m.downloads>=5000).sort((a,b)=>b[1].downloads-a[1].downloads)
const listings=sources.flatMap(([repo,m])=>Object.entries(m.installs).map(([name,count])=>({repo,name,count})))
listings.sort((a,b)=>b.count-a.count)
const text=[
 '# Game development skill research','',
 'Snapshot from '+research.observed+'. This release adds '+additions.length+' workflows from '+sources.length+' projects. [Search terms and counts](tools/popularity.json) · [Full coverage](COVERAGE.md)','',
 '## What changed','',
 'The largest gaps in the original directory included camera control, input handling, save migration, several genres and specialized Three.js rendering. The additions also cover editor automation, animation, asset pipelines, multiplayer and release checks. Popularity helped choose what to investigate. The router scores project fit and task intent independently of popularity.','',
 '## GitHub release downloads','',
 'These projects passed 5,000 observed asset downloads and contributed new game development workflows. Each count sums the public release asset download_count values across the scanned pages. Manifests, checksum files, updates, sample data and multiple platform packages can all count. GitHub does not publish a universal installation counter for skills. A zero or missing count says little about use of a Markdown-only repository.','',
 '| Project and release history | Asset downloads | Releases scanned | Stars |','|---|---:|---:|---:|',
 ...downloads.map(([repo,m])=>'| ['+repo+'](https://github.com/'+repo+'/releases) | '+fmt(m.downloads)+' | '+fmt(m.releases)+' | '+fmt(m.stars)+' |'),
 '', '## Leading skills.sh listings in this update','',
 'These are individual listing install counts reported by skills.sh. The same project may have multiple listings. No counts are combined with GitHub downloads or stars.','',
 '| Listing | Installs |','|---|---:|',
 ...listings.slice(0,20).map(({repo,name,count})=>'| ['+repo+'/'+name+'](https://skills.sh/'+repo.toLowerCase()+'/'+name+') | '+fmt(count)+' |'),
 '', '## Search and selection','',
 '- GitHub repository search used '+research.githubQueries.length+' queries, a 50-star floor, non-archived results and up to 80 repositories per query ordered by stars. From '+research.githubResults+' unique results, '+research.inspectedReleases+' previously unrepresented repositories passing a 100-star and topic screen were checked via the [releases API](https://docs.github.com/en/rest/releases/releases#list-releases). This sample favors established projects.',
 '- The [skills.sh directory](https://skills.sh/) was searched with '+research.skillQueries.length+' queries and up to 100 results per query. Across '+fmt(research.skillResults)+' distinct listing IDs the maximum observed install count per ID was retained. We compared the listings with both installed IDs and bundled guide paths, including missing subjects in suites already represented.',
 '- We prioritized relevant projects with at least 5,000 asset downloads or listings with at least 5,000 installs. We also included complementary skills such as Aseprite, web game testing and other members of relevant suites. Some added workflows cover multiple related guides. General-purpose tools, inaccessible listings, duplicate coverage, unrelated video workflows, game-specific fan production and offensive tools were excluded. This is a curated snapshot of the search results.',
 '- Original directory metadata remains independent. Local workflows cover tools whose setup, licensing or current distribution prevents bundling the upstream package. Some listed topics now live in reference pages or other guides. The OpenAI web game and Higgsfield game generation documents are historical snapshots. Inspect [pinned sources and notices]('+home+'/library/README.md) before relying on a third-party procedure.',
 '', '## All additions','',
 'Each row links to the installed procedure and the reviewed source. The listing column identifies the particular skills.sh observation when available. For a suite this may be one member. A dash means no matched listing was recorded. Guide counts include reference documents. Zero means a local workflow alone.','',
 '| Workflow | Source | Listing | Installs | Guides |','|---|---|---|---:|---:|'
]
for(const row of additions){
 const match=catalog.find(x=>x.id===row.id)
 const data=research.sources[row.source]
 assert(match&&data)
 if(row.listing)assert(Number.isInteger(data.installs[row.listing]))
 const listing=row.listing?'['+row.listing+'](https://skills.sh/'+row.source.toLowerCase()+'/'+row.listing+')':'—'
 text.push('| ['+row.id+']('+home+'/'+match.file+') | ['+row.source+']('+row.url+') | '+listing+' | '+fmt(data.installs[row.listing])+' | '+match.guides+' |')
}
fs.writeFileSync('RESEARCH.md',text.join('\n')+'\n')
