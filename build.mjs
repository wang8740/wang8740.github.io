import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,cpSync,rmSync,existsSync} from 'node:fs';
import {dirname} from 'node:path';

const root='https://wang8740.github.io';
const scholar='https://scholar.google.com/citations?user=u8gID6EAAAAJ';
const orcid='https://orcid.org/0000-0003-1120-8248';
const scholarLinks=[scholar,'https://github.com/wang8740','https://www.linkedin.com/in/wang-xinran/',orcid];
const papers=JSON.parse(readFileSync('publications.json','utf8'));
const unique=items=>assert.equal(new Set(items).size,items.length);
unique(papers.map(p=>p.id));
unique(papers.map(p=>p.title));
unique(papers.filter(p=>p.doi).map(p=>p.doi.toLowerCase()));
for(const p of papers) {
  assert(p.authors.every(a=>!/[{}\\]/.test(a)),p.id);
  assert(p.authors.includes('Xinran Wang') && /^https:/.test(p.url) && /^\d{4}$/.test(p.year));
  assert(/^[a-z][a-z-]+$/.test(p.id));
}
const yearOrder=papers.slice().sort((a,b)=>b.year-a.year);
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function presentation(p,markdown=false) {
  if(!p.distinction) return '';
  if(!p.presentationUrl) return ' · '+p.distinction;
  const [format,...details]=p.distinction.split(' · ');
  const link=markdown?'['+format+']('+p.presentationUrl+')':'<a class="presentation" href="'+esc(p.presentationUrl)+'">'+esc(format)+'</a>';
  return ' · '+[link,...details].join(' · ');
}
const enPDF='/Xinran_Wang_CV.pdf', zhPDF='/Xinran_Wang_CV_zh.pdf';
const dissertation='Customizable Alignment of Large Language Models: User-Specified Safety Detection, Value Palettes, and Risk Calibration';
const honors=[
  'Rising Stars in EECS, selected participant, Seattle (2026–27)',
  'Doctoral Dissertation Fellowship, University of Minnesota (2025–26)',
  'IEEE BigData Best Student Paper Award, coauthor of DynamicFL (2024)',
  '3M Science and Technology Graduate Fellowship (2023)',
  'CS-IDEA Fellowship (2023)',
  'John N. Quiring Fellowship in Statistics (2020)',
  'Outstanding Graduate Award, Tsinghua University (2016)',
  'Outstanding Thesis Award, Tsinghua University (2016)'
];
const schools=['University of Minnesota','Tsinghua University'];
const known=['Trustworthy AI','Large language model post-training','AI alignment','Risk assessment','Human oversight','AI for healthcare','Collaborative learning'];
const education=['Ph.D. in Computer Science, University of Minnesota (September 2026)','M.S. in Statistics, University of Minnesota (2021)','Master’s in Economics, Tsinghua University (2016)','Bachelor’s in Economics, Tsinghua University (2012)'];
const identity={'@type':'Person','@id':root+'/#person',name:'Xinran Wang',alternateName:'王欣然',givenName:'Xinran',familyName:'Wang',url:root+'/',image:root+'/profile-photo.jpg',jobTitle:'Senior AI Scientist',worksFor:{'@type':'Organization',name:'Optum',parentOrganization:{'@type':'Organization',name:'UnitedHealth Group'}},alumniOf:schools.map(name=>({'@type':'CollegeOrUniversity',name})),hasCredential:education.map(name=>({'@type':'EducationalOccupationalCredential',name})),award:honors,knowsAbout:known,identifier:{'@type':'PropertyValue',propertyID:'ORCID',value:orcid.split('/').at(-1),url:orcid},sameAs:scholarLinks};
const zhProfileUpdated='2026-12-21';
const zhPages=new Set(['/zh/','/zh/cv/','/zh/publications/']);
const profilePaths=new Set(['/','/cv/','/zh/','/zh/cv/']);
const defenseSource='https://www.linkedin.com/posts/chalianwar_today-xinran-wang-passed-the-final-defense-activity-7501682265173876736-BAMA';
const defenseExcerpt='Xinran led our work on LLM alignment, including MAP (ICLR 2025 oral) and Quantile-Guided Alignment (NeurIPS 2025 spotlight)';
const profileSources=[
  'https://chalianwar.github.io/lab/',
  'https://grad.umn.edu/news-events/news-overview/2025-2026-doctoral-dissertation-fellows'
];
const files=new Map();
function metadata({zh,kind,title,description,url}) {
  const lang=zh?'zh-CN':'en',profile=kind==='home';
  const data={'@context':'https://schema.org','@type':profile?'ProfilePage':kind==='cv'?'AboutPage':'CollectionPage','@id':url+'#page',url,name:title,description,inLanguage:lang};
  if(zh) data.dateModified=zhProfileUpdated;
  if(profile || kind==='cv') data.citation=[defenseSource,...profileSources];
  if(profile) data.mainEntity={...identity,description};
  else if(kind==='cv') {
    data.mainEntity=identity;
    data.associatedMedia={'@type':'MediaObject',contentUrl:root+(zh?zhPDF:enPDF),encodingFormat:'application/pdf',inLanguage:lang};
  } else {
    data.about=identity;
    data.mainEntity={'@type':'ItemList',numberOfItems:papers.length,itemListElement:yearOrder.map((p,i)=>({
      '@type':'ListItem',position:i+1,item:{'@type':'ScholarlyArticle','@id':root+'/publications/#'+p.id,
        headline:p.title,name:p.title,datePublished:String(p.year),url:p.url,...(p.doi?{sameAs:'https://doi.org/'+p.doi}:{}),
        author:p.authors.map(name=>name==='Xinran Wang'?{'@type':'Person',name,'@id':identity['@id']}:{'@type':'Person',name}),
        isPartOf:{'@type':'CreativeWork',name:p.venue+' '+p.year}}
    }))};
  }
  const update=zh ? '<meta name="dateUpdate" content="'+zhProfileUpdated+'">\n' : '';
  return update+'<link rel="me" href="'+orcid+'">\n<meta name="author" content="Xinran Wang 王欣然">\n'+Object.entries({
    'og:title':title,'og:description':description,'og:image':root+'/profile-photo.jpg','og:image:alt':'Xinran Wang 王欣然',
    'og:url':url,'og:type':profile?'profile':'website','og:locale':zh?'zh_CN':'en_US','og:locale:alternate':zh?'en_US':'zh_CN'
  }).map(([name,v])=>'<meta property="'+name+'" content="'+esc(v)+'">').join('\n')+
    '\n<meta name="twitter:card" content="summary">\n<script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>\n';
}
const htmlText=html=>html.replace(/<[^>]+>/g,' ').replaceAll('&amp;','&').replace(/\s+/g,' ').trim();
for(const zh of [false,true]) {
  const home=zh?'/zh/':'/', alt=zh?'/':'/zh/', pdf=zh?zhPDF:enPDF;
  const t=(en,cn)=>zh?cn:en;
  const raw=readFileSync('.'+home+'index.html','utf8');
  const name=t('Xinran Wang 王欣然','王欣然 Xinran Wang');
  const cv=home+'cv/',pub=home+'publications/';
  const section=id=>raw.match(new RegExp('<section id="'+id+'">[\\s\\S]+?</section>'))[0];
  const pubBlock=section('publications');
  assert(raw.includes('<b>'+papers.length+t(' publications',' 篇学术论文')+'</b>'));
  assert.equal((pubBlock.match(/<article\b|<li>/g)||[]).length,papers.length);
  for(const p of papers) assert(htmlText(pubBlock).toLowerCase().includes(p.title.toLowerCase()),p.id);
  for(const u of scholarLinks) assert(raw.includes(u),u);
  const homeTitle=htmlText(raw.match(/<title>(.*?)<\/title>/)[1]);
  const homeDesc=raw.match(/<meta content="([^"]+)" name="description"/)[1];
  const head=raw.split('</head>')[0];
  const nav=raw.match(/<header>[\s\S]+?<\/header>/)[0];
  const footer=raw.match(/<footer[\s\S]+?<\/footer>/)[0]
    .replace(/<a class="recent-notes"[^>]*>[^<]*<\/a>/,'');
  files.set(home,raw.replace('</head>',metadata({zh,kind:'home',url:root+home,title:homeTitle,description:homeDesc})+'</head>'));
  function subpage(kind,title,desc,content) {
    const suffix=kind+'/',local=home+suffix,url=root+local;
    const subhead=head.replace(/<title>.+?<\/title>/,'<title>'+esc(title)+'</title>')
      .replace(homeDesc,esc(desc)).replace(/<link href="https:\/\/wang8740\.github\.io(\/(?:zh\/)?)" (rel="canonical"|hreflang)/g,(_,path,attr)=>'<link href="'+root+path+suffix+'" '+attr)
      +metadata({zh,kind,title,description:desc,url})+'</head>';
    const subnav=nav.replaceAll('href="#','href="'+home+'#').replace('class="lang" href="'+alt+'"','class="lang" href="'+alt+suffix+'"').replace('href="'+home+'#publications"','href="'+pub+'"');
    files.set(local,subhead+'\n<body class="subpage '+kind+'">'+subnav+'<main>'+content+footer+'</main></body></html>\n');
  }
  let downloads=raw.match(/<div class="downloads">[\s\S]*?<\/div>/)[0].replace(/<a class="cv-web".*?<\/a>/,'');
  if(!zh) downloads=downloads.replace('</div>','<a href="/Xinran_Wang_CV_zh.pdf" download="Xinran_Wang_CV_zh.pdf" lang="zh-CN">中文简历 PDF</a></div>');
  const heading=(label,description)=>'<div class="page-heading"><a class="byline" href="'+home+'">'+name+'</a><h1>'+label+'</h1><p>'+description+'</p></div>';
  const links='<div class="textlinks"><a href="'+scholar+'">Google Scholar</a><a href="'+orcid+'" rel="me">ORCID</a><a href="'+cv+'">'+t('Academic CV','学术简历')+'</a></div>';
  const filters='<div hidden class="filters" role="search"><label>'+t('Search publications','搜索论文')+'<input type="search" autocomplete="off" placeholder="'+t('Title, author, venue or year','标题、作者、主题、会议或年份')+'"></label><label><input type="checkbox"> '+t('First author only','只看第一作者')+'</label><output aria-live="polite"></output><button type="button" hidden>'+t('Reset','重置')+'</button></div>';
  const firstCredit=p=>p.authors[0]==='Xinran Wang'?t(' · First author',' · 第一作者'):'';
  function paper(p){
    const names=p.authors.map(a=>a==='Xinran Wang'?'<b>Xinran Wang</b>':esc(a)).join(', ');
    const distinction=presentation(p);
    return '<li id="'+p.id+'" data-first="'+(p.authors[0]==='Xinran Wang')+'" data-terms="'+esc(p.zh)+'"><div class="pub-meta">'+p.venue+' '+p.year+distinction+firstCredit(p)+'</div><h3><a href="'+esc(p.url)+'" lang="en">'+esc(p.title)+'</a></h3><p class="authors">'+names+'</p>'+
      (p.doi?'<a class="doi" href="https://doi.org/'+p.doi+'">doi.org/'+p.doi+'</a>':'')+'</li>';
  }
  const pubIntro=t(papers.length+' published works, including conference papers, journal articles, workshops and Findings.','共 '+papers.length+' 篇已发表论文，涵盖会议、期刊、研讨会及 Findings。');
  subpage('publications',name+t(' | Publications in trustworthy AI and machine learning','｜学术论文与代表作'),
    t('Explore '+papers.length+' publications by Xinran Wang (王欣然) on AI and machine learning, including first-author work at ICLR (Oral), NeurIPS (Spotlight) and NAACL.',
      name+'，研究可信人工智能、大模型对齐、分布式学习与医疗 AI。'+pubIntro),
    heading(t('Publications','学术论文'),pubIntro)+links+filters+'<ol class="papers">'+yearOrder.map(paper).join('\n')+'</ol>');
  const cvIntro=t('Senior AI Scientist at Optum, UnitedHealth Group. I earned my Ph.D. in Computer Science at the University of Minnesota in September 2026. My research focuses on trustworthy AI, language model post-training and human oversight.',
    '王欣然，2026 年 9 月获明尼苏达大学计算机科学博士学位，现任美国联合健康集团 Optum 资深 AI 科学家。研究可信人工智能、大语言模型后训练与人机协同决策。');
  const row=(date,role,description)=>'<div class="row"><dt>'+date+'</dt><dd><strong>'+role+'</strong><div>'+description+'</div></dd></div>';
  const history=section('cv').replace('</dl>',row('2016–18',t('Management Trainee · Shanghai Pudong Development Bank','总行管理培训生 · 上海浦东发展银行'),t('Worked in corporate banking, credit cards and financial markets, including risk analysis.','参与公司银行、信用卡及金融市场业务，开展风险分析。'))+row('2010',t('Exchange student · Queen’s University','交换生 · 加拿大女王大学'),t('School of Business, Kingston, Canada.','加拿大金斯顿，商学院。'))+'</dl>')
    .replace('<div class="row"><dt>2016 / 2012',row('2019',t('Algorithms and Software Engineer · Kolmostar','算法与软件工程师 · Kolmostar'),t('Developed tools for chip failure analysis and antenna anomaly detection using satellite signals.','利用卫星信号开发芯片故障分析与天线异常检测工具。'))+'<div class="row"><dt>2016 / 2012')
    .replace('</section>','<p class="thesis"><strong>'+t('Ph.D. dissertation','博士论文')+'</strong><br><span lang="en">'+dissertation+'</span></p></section>');
  const cvPapers='<section id="papers"><h2>'+t('Publications','学术论文')+'</h2><a href="'+pub+'">'+t('Search all '+papers.length+' publications','检索全部 '+papers.length+' 篇论文')+' →</a><ol class="compact">'+yearOrder.map(p=>'<li><a href="'+pub+'#'+p.id+'">'+esc(p.title)+'</a> <span>'+p.venue+' '+p.year+presentation(p)+firstCredit(p)+'</span></li>').join('')+'</ol></section>';
  const cvTalks=readFileSync('includes/talks.'+(zh?'zh':'en')+'.html','utf8').trim();
  assert(cvTalks.startsWith('<section id="talks">') && cvTalks.includes('<dt>2026</dt>') && cvTalks.includes('<dt>2020</dt>'));
  subpage('cv',name+t(' | Curriculum Vitae | Trustworthy AI','｜学术简历｜明尼苏达大学计算机博士'),
    t('CV of Xinran Wang (王欣然), University of Minnesota PhD and Doctoral Dissertation Fellow. Research leadership, teaching, student mentoring and honors.',cvIntro),
    heading(t('Curriculum vitae','学术简历'),cvIntro)+'<div class="cv-actions">'+downloads+'<span>'+t('December 2026','2026 年 12 月版')+'</span></div>'+
    '<div class="textlinks"><a href="mailto:wang8740@umn.edu">wang8740@umn.edu</a><a href="'+scholar+'">Google Scholar</a><a href="'+orcid+'" rel="me">ORCID</a><a href="'+pub+'">'+t('Publications','论文目录')+'</a></div>'+
    history+section('awards')+cvPapers+section('research-leadership')+section('teaching')+cvTalks+section('leadership'));
}
const urls=[...files.keys(),enPDF,zhPDF];
const sitemapUrls=[...urls,'/desktop-agents/','/omninvent/'];
const target=path=>'dist'+path+(path.endsWith('/')?'index.html':'');
rmSync('dist',{recursive:true,force:true});
cpSync('public','dist',{recursive:true});
for(const url of [enPDF,zhPDF])assert.equal(readFileSync(target(url)).subarray(0,5).toString(),'%PDF-');
for(const [path,html] of files) {
  for(const p of papers.filter(p=>p.presentationUrl)) {
    assert(html.includes('href="'+p.presentationUrl+'"'),path+' missing presentation link for '+p.id);
  }
  if(zhPages.has(path)) {
    assert(html.includes('name="dateUpdate" content="'+zhProfileUpdated+'"'));
    assert([...htmlText(html.match(/<title>(.+?)<\/title>/)[1])].length<=32,path+' title exceeds 32 characters');
  }
  assert(html.includes('href="'+orcid+'" rel="me"'),path+' missing ORCID link');
  if(profilePaths.has(path)) {
    assert(html.includes(JSON.stringify(defenseSource)),path+' missing defense citation');
    for(const source of profileSources) assert(html.includes('href="'+source+'"'),path+' missing profile source '+source);
  }
  unique(Array.from(html.matchAll(/ id="([^"]+)"/g),m=>m[1]));
  assert(html.includes('href="'+root+path+'" rel="canonical"'));
  for(const [,ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    const u=new URL(ref,root+path);
    if(u.origin!==root) continue;
    const dst=files.get(u.pathname);
    assert(dst||existsSync(target(u.pathname)),path+' → '+ref);
    if(u.hash)assert(dst?.includes('id="'+u.hash.slice(1)+'"'),path+' → '+ref);
  }
  mkdirSync(dirname(target(path)),{recursive:true});
  writeFileSync(target(path),html);
}
writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+root+'/sitemap.xml\n');
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemapUrls.map(path=>'  <url><loc>'+root+path+'</loc>'+(zhPages.has(path)?'<lastmod>'+zhProfileUpdated+'</lastmod>':'')+'</url>').join('\n')+'\n</urlset>\n');
const leadershipText=path=>htmlText(files.get(path).match(/<section id="research-leadership">[\s\S]*?<\/h2>([\s\S]+?)<\/section>/)[1]);
const facts=[
  '# Xinran Wang (王欣然)','',
  '> Senior AI Scientist at Optum, UnitedHealth Group. Ph.D. in Computer Science, University of Minnesota, September 2026. Research in trustworthy AI, large language model post-training for alignment, statistical risk assessment, human oversight and healthcare AI.',
  '', '王欣然，清华大学经济学学士、硕士，明尼苏达大学统计学硕士、计算机科学博士（2026 年 9 月）。研究可信人工智能、大语言模型后训练、价值对齐与风险评估。入选西雅图 Rising Stars in EECS，获明尼苏达大学博士论文奖学金、3M 奖学金、IEEE BigData 最佳学生论文奖（合著）及清华大学优秀毕业生和优秀硕士学位论文荣誉。','',
  '## Public profiles and CVs (December 2026)','',
  ...urls.map((path,i)=>'- ['+['Profile','Publications','Academic CV','中文主页','论文目录','中文简历','CV in English (PDF)','中文简历（PDF）'][i]+']('+root+path+')'),
  '- [ORCID '+orcid.split('/').at(-1)+']('+orcid+')','- [Google Scholar]('+scholar+')','- [GitHub]('+scholarLinks[1]+')','- [LinkedIn]('+scholarLinks[2]+')','',
  '## Education','',...education.map(e=>'- '+e),'- Dissertation: '+dissertation,'',
  '## Selected honors and fellowships','',...honors.map(h=>'- '+h),
  '', '[Fellowship details from the University of Minnesota Graduate School](https://grad.umn.edu/funding/current-students/doctoral-dissertation-fellowship)',
  '', '## Dissertation nomination','', 'In 2026, Minnesota Computer Science and Engineering recommended her dissertation for the ACM Doctoral Dissertation Award. This was a nomination only.','',
  '## Research independence and leadership / 独立科研与学术领导力','',leadershipText('/'),'',leadershipText('/zh/'),'',
  '> “'+defenseExcerpt+'”','',
  '— [Ali Anwar](https://chalianwar.github.io/), Xinran Wang’s Ph.D. advisor. Excerpt from his [public note after her dissertation defense]('+defenseSource+').','',
  '[DMLSys 实验室毕业生]('+profileSources[0]+') · [明尼苏达大学研究生院博士论文奖学金获奖名单]('+profileSources[1]+')','',
  '## Research notes','',
  '- [What does a passing CAD test prove?]('+root+'/omninvent/) — Interactive Omninvent research note on auditing CAD acceptance tests.','',
  '- [Can an open model match Skydive on desktop tasks?]('+root+'/desktop-agents/) — Interactive OSWorld-50 analysis by Xinran Wang, Jin Du and Xun Xian.','',
  '## Teaching and advising','', 'Teaching assistant for five statistics courses at Minnesota. Guest lecture in CSCI 8735 and teaching materials for generative AI. Mentored four master’s students and about five undergraduates at Minnesota, and three undergraduates at ITU in Pakistan.','',
  '## Publications','',papers.length+' publications including journals, conferences, workshops and Findings. The first three below are selected first-author works.','',
  ...papers.map(p=>'- ['+p.title+']('+p.url+') — '+p.venue+' '+p.year+presentation(p,true)+(p.authors[0]==='Xinran Wang'?' · First author / 第一作者':'')+'\n  '+p.authors.join(', ')+(p.doi?' · [DOI](https://doi.org/'+p.doi+')':'')), ''
];
writeFileSync('dist/llms.txt',facts.join('\n'));
console.log(files.size+' static pages, '+papers.length+' publications, 2 CVs and discovery files checked.');
