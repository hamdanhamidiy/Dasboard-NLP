'use strict';

const EXPERIMENTS = [
  { exp:'Exp 1', repr:'BoW', algo:'Decision Tree', balancing:'Tanpa', accuracy:0.7097, precision:0.7053, recall:0.7097, f1:0.6836, group:'classical' },
  { exp:'Exp 2', repr:'N-Grams(2,3)', algo:'Decision Tree', balancing:'Tanpa', accuracy:0.6663, precision:0.6712, recall:0.6663, f1:0.6045, group:'classical' },
  { exp:'Exp 3', repr:'TF-IDF(1,3)', algo:'Decision Tree', balancing:'Tanpa', accuracy:0.6952, precision:0.6974, recall:0.6952, f1:0.6610, group:'classical' },
  { exp:'Exp 4', repr:'BoW', algo:'Naive Bayes', balancing:'Tanpa', accuracy:0.7004, precision:0.6940, recall:0.7004, f1:0.6953, group:'classical' },
  { exp:'Exp 5', repr:'N-Grams(2,3)', algo:'Naive Bayes', balancing:'Tanpa', accuracy:0.6952, precision:0.6830, recall:0.6952, f1:0.6703, group:'classical' },
  { exp:'Exp 6', repr:'TF-IDF(1,3)', algo:'Naive Bayes', balancing:'Tanpa', accuracy:0.7066, precision:0.7138, recall:0.7066, f1:0.6652, group:'classical' },

  { exp:'Exp 7', repr:'BoW', algo:'Decision Tree', balancing:'SMOTE', accuracy:0.3967, precision:0.6124, recall:0.3967, f1:0.4320, group:'classical' },
  { exp:'Exp 8', repr:'BoW', algo:'Naive Bayes', balancing:'SMOTE', accuracy:0.6694, precision:0.6696, recall:0.6694, f1:0.6656, group:'classical' },
  { exp:'Exp 9', repr:'TF-IDF(1,3)', algo:'Decision Tree', balancing:'SMOTE', accuracy:0.6901, precision:0.6878, recall:0.6901, f1:0.6589, group:'classical' },
  { exp:'Exp 10', repr:'TF-IDF(1,3)', algo:'Naive Bayes', balancing:'SMOTE', accuracy:0.6839, precision:0.6973, recall:0.6839, f1:0.6859, group:'classical' },

  { exp:'Exp 11', repr:'Word2Vec', algo:'Decision Tree', balancing:'SMOTE', accuracy:0.4618, precision:0.4965, recall:0.4618, f1:0.4755, group:'embedding' },
  { exp:'Exp 12', repr:'Word2Vec', algo:'Gaussian NB', balancing:'SMOTE', accuracy:0.5857, precision:0.5267, recall:0.5857, f1:0.5126, group:'embedding' },
  { exp:'Exp 13', repr:'FastText', algo:'Decision Tree', balancing:'SMOTE', accuracy:0.4690, precision:0.4992, recall:0.4690, f1:0.4817, group:'embedding' },
  { exp:'Exp 14', repr:'FastText', algo:'Gaussian NB', balancing:'SMOTE', accuracy:0.5878, precision:0.5310, recall:0.5878, f1:0.5071, group:'embedding' },
  { exp:'Exp 15', repr:'GloVe', algo:'Decision Tree', balancing:'SMOTE', accuracy:0.5630, precision:0.6002, recall:0.5630, f1:0.5762, group:'embedding' },
  { exp:'Exp 16', repr:'GloVe', algo:'Gaussian NB', balancing:'SMOTE', accuracy:0.5837, precision:0.5993, recall:0.5837, f1:0.5807, group:'embedding' },

  { exp:'Exp 17', repr:'BoW', algo:'SVM Linear', balancing:'Tanpa', accuracy:0.7324, precision:0.7273, recall:0.7324, f1:0.7291, group:'svm' },
  { exp:'Exp 18', repr:'N-Grams(2,3)', algo:'SVM Linear', balancing:'Tanpa', accuracy:0.6818, precision:0.6657, recall:0.6818, f1:0.6622, group:'svm' },
  { exp:'Exp 19', repr:'TF-IDF(1,3)', algo:'SVM Linear', balancing:'Tanpa', accuracy:0.7459, precision:0.7389, recall:0.7459, f1:0.7380, group:'svm' },
  { exp:'Exp 20', repr:'BoW', algo:'SVM Linear', balancing:'SMOTE', accuracy:0.6653, precision:0.6791, recall:0.6653, f1:0.6705, group:'svm' },
  { exp:'Exp 21', repr:'TF-IDF(1,3)', algo:'SVM Linear', balancing:'SMOTE', accuracy:0.7283, precision:0.7262, recall:0.7283, f1:0.7271, group:'svm' },
  { exp:'Exp 22', repr:'Word2Vec', algo:'SVM RBF', balancing:'SMOTE', accuracy:0.5764, precision:0.5027, recall:0.5764, f1:0.4910, group:'svm' },
  { exp:'Exp 23', repr:'FastText', algo:'SVM RBF', balancing:'SMOTE', accuracy:0.5589, precision:0.4373, recall:0.5589, f1:0.4866, group:'svm' },
  { exp:'Exp 24', repr:'GloVe', algo:'SVM RBF', balancing:'SMOTE', accuracy:0.7025, precision:0.7209, recall:0.7025, f1:0.7082, group:'svm' },

  { exp:'Exp 25', repr:'BERT', algo:'Fine-Tuning BERT', balancing:'Tanpa', accuracy:0.8450, precision:0.8492, recall:0.8450, f1:0.8462, group:'transformer' },
  { exp:'Exp 26', repr:'FinBERT', algo:'Fine-Tuning FinBERT', balancing:'Tanpa', accuracy:0.8719, precision:0.8720, recall:0.8719, f1:0.8719, group:'transformer' },
];

const CLASS_DIST = [
  { label:'Neutral', count:2873, percent:59.4 },
  { label:'Positive', count:1363, percent:28.2 },
  { label:'Negative', count:604, percent:12.5 },
];

const TEXT_LENGTH = [
  { label:'Negative', char:82.9, word:11.9, max:206 },
  { label:'Neutral', char:88.6, word:11.6, max:256 },
  { label:'Positive', char:94.8, word:12.9, max:257 },
];

const COLORS = {
  blue:'#2563eb',
  green:'#16a34a',
  red:'#dc2626',
  amber:'#f59e0b',
  violet:'#7c3aed',
  cyan:'#0891b2',
  dark:'#111827',
  slate:'#64748b',
  line:'#e5e7eb'
};

const chartStore = new Map();

function fmt(n){
  return Number(n).toFixed(4);
}

function pct(n){
  return `${Math.round(n * 100)}%`;
}

function sortedExperiments(){
  return [...EXPERIMENTS].sort((a,b)=>b.f1-a.f1);
}

function chartDefaults(){
  if (typeof Chart === 'undefined') return;

  Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
  Chart.defaults.color = '#64748b';
  Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(15,23,42,.94)';
  Chart.defaults.plugins.tooltip.padding = 12;
  Chart.defaults.plugins.tooltip.cornerRadius = 12;
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
}

function destroyChart(id){
  if(chartStore.has(id)){
    chartStore.get(id).destroy();
    chartStore.delete(id);
  }
}

function makeChart(id, config){
  const el = document.getElementById(id);
  if(!el || typeof Chart === 'undefined') return;

  destroyChart(id);

  const chart = new Chart(el, config);
  chartStore.set(id, chart);
}

function barColor(item){
  if(item.exp === 'Exp 26') return COLORS.amber;
  if(item.group === 'transformer') return COLORS.violet;
  if(item.group === 'svm') return COLORS.blue;
  if(item.group === 'embedding') return COLORS.cyan;
  if(item.balancing === 'SMOTE') return COLORS.green;
  return COLORS.slate;
}

function baseOptions(extra = {}){
  return {
    responsive:true,
    maintainAspectRatio:false,
    plugins:{
      legend:{
        display:false
      },
      tooltip:{
        callbacks:{
          label:(ctx)=>{
            const value = typeof ctx.raw === 'number' ? fmt(ctx.raw) : ctx.raw;
            return `${ctx.dataset.label || ''}: ${value}`;
          }
        }
      }
    },
    scales:{
      x:{
        grid:{display:false},
        ticks:{
          color:'#64748b',
          font:{size:11}
        }
      },
      y:{
        grid:{color:'rgba(100,116,139,.16)'},
        ticks:{
          color:'#64748b',
          font:{size:11}
        },
        beginAtZero:true
      }
    },
    ...extra
  };
}

function buildOverviewCharts(){
  const data = sortedExperiments();

  makeChart('chartF1', {
    type:'bar',
    data:{
      labels:data.map(d=>d.exp.replace('Exp ', 'E')),
      datasets:[
        {
          label:'Weighted F1',
          data:data.map(d=>d.f1),
          backgroundColor:data.map(barColor),
          borderRadius:9,
          borderSkipped:false
        }
      ]
    },
    options:baseOptions({
      indexAxis:'y',
      scales:{
        x:{
          min:0,
          max:0.95,
          grid:{color:'rgba(100,116,139,.16)'},
          ticks:{
            callback:v=>Number(v).toFixed(1)
          }
        },
        y:{
          grid:{display:false},
          ticks:{font:{size:11}}
        }
      },
      plugins:{
        legend:{display:false},
        tooltip:{
          callbacks:{
            title:(ctx)=>{
              const item = data[ctx[0].dataIndex];
              return `${item.exp} — ${item.repr}`;
            },
            label:(ctx)=>`F1: ${fmt(ctx.raw)}`
          }
        }
      }
    })
  });

  makeChart('chartDistribution', {
    type:'doughnut',
    data:{
      labels:CLASS_DIST.map(d=>`${d.label} (${d.percent}%)`),
      datasets:[
        {
          data:CLASS_DIST.map(d=>d.count),
          backgroundColor:[COLORS.blue,COLORS.green,COLORS.red],
          borderWidth:5,
          borderColor:'#fff',
          hoverOffset:8
        }
      ]
    },
    options:{
      responsive:true,
      maintainAspectRatio:false,
      cutout:'64%',
      plugins:{
        legend:{
          position:'bottom',
          labels:{
            padding:18,
            font:{weight:800}
          }
        },
        tooltip:{
          callbacks:{
            label:(ctx)=>`${ctx.label}: ${ctx.raw.toLocaleString('id-ID')} data`
          }
        }
      }
    }
  });
}

function buildDatasetCharts(){
  makeChart('chartClassBar', {
    type:'bar',
    data:{
      labels:CLASS_DIST.map(d=>d.label),
      datasets:[
        {
          label:'Jumlah Data',
          data:CLASS_DIST.map(d=>d.count),
          backgroundColor:[COLORS.blue,COLORS.green,COLORS.red],
          borderRadius:12,
          borderSkipped:false
        }
      ]
    },
    options:baseOptions({
      plugins:{
        legend:{display:false},
        tooltip:{
          callbacks:{
            label:(ctx)=>`${ctx.raw.toLocaleString('id-ID')} data`
          }
        }
      }
    })
  });

  makeChart('chartTextLength', {
    type:'bar',
    data:{
      labels:TEXT_LENGTH.map(d=>d.label),
      datasets:[
        {
          label:'Rata-rata karakter',
          data:TEXT_LENGTH.map(d=>d.char),
          backgroundColor:COLORS.blue,
          borderRadius:10
        },
        {
          label:'Rata-rata kata',
          data:TEXT_LENGTH.map(d=>d.word),
          backgroundColor:COLORS.green,
          borderRadius:10
        },
        {
          label:'Maks karakter',
          data:TEXT_LENGTH.map(d=>d.max),
          backgroundColor:COLORS.amber,
          borderRadius:10
        }
      ]
    },
    options:baseOptions({
      plugins:{
        legend:{
          display:true,
          position:'bottom'
        }
      }
    })
  });
}

function buildExperimentCharts(){
  const data = sortedExperiments();

  makeChart('chartScatter', {
    type:'scatter',
    data:{
      datasets:[
        {
          label:'Classical ML',
          data:data
            .filter(d=>d.group==='classical')
            .map(d=>({x:d.accuracy,y:d.f1,label:d.exp})),
          backgroundColor:COLORS.slate,
          pointRadius:6
        },
        {
          label:'Word Embedding',
          data:data
            .filter(d=>d.group==='embedding')
            .map(d=>({x:d.accuracy,y:d.f1,label:d.exp})),
          backgroundColor:COLORS.cyan,
          pointRadius:6
        },
        {
          label:'SVM',
          data:data
            .filter(d=>d.group==='svm')
            .map(d=>({x:d.accuracy,y:d.f1,label:d.exp})),
          backgroundColor:COLORS.blue,
          pointRadius:6
        },
        {
          label:'Transformer',
          data:data
            .filter(d=>d.group==='transformer')
            .map(d=>({x:d.accuracy,y:d.f1,label:d.exp})),
          backgroundColor:COLORS.amber,
          pointRadius:8
        }
      ]
    },
    options:baseOptions({
      plugins:{
        legend:{
          display:true,
          position:'bottom'
        },
        tooltip:{
          callbacks:{
            label:(ctx)=>`${ctx.raw.label}: Accuracy ${fmt(ctx.raw.x)} | F1 ${fmt(ctx.raw.y)}`
          }
        }
      },
      scales:{
        x:{
          title:{
            display:true,
            text:'Accuracy'
          },
          min:0.35,
          max:0.92,
          grid:{color:'rgba(100,116,139,.16)'}
        },
        y:{
          title:{
            display:true,
            text:'Weighted F1'
          },
          min:0.35,
          max:0.92,
          grid:{color:'rgba(100,116,139,.16)'}
        }
      }
    })
  });

  const groups = [
    ['classical','Classical ML'],
    ['embedding','Word Embedding'],
    ['svm','SVM'],
    ['transformer','Transformer']
  ].map(([key,label])=>{
    const values = EXPERIMENTS
      .filter(d=>d.group===key)
      .map(d=>d.f1);

    return {
      label,
      f1: values.reduce((a,b)=>a+b,0)/values.length
    };
  });

  makeChart('chartGroup', {
    type:'bar',
    data:{
      labels:groups.map(g=>g.label),
      datasets:[
        {
          label:'Rata-rata F1',
          data:groups.map(g=>g.f1),
          backgroundColor:[COLORS.slate,COLORS.cyan,COLORS.blue,COLORS.amber],
          borderRadius:12,
          borderSkipped:false
        }
      ]
    },
    options:baseOptions({
      scales:{
        y:{
          min:0,
          max:0.9,
          grid:{color:'rgba(100,116,139,.16)'}
        }
      }
    })
  });
}

function buildBestCharts(){
  const top8 = sortedExperiments().slice(0,8);

  makeChart('chartTop8', {
    type:'bar',
    data:{
      labels:top8.map(d=>`${d.exp}\n${d.repr}`),
      datasets:[
        {
          label:'Accuracy',
          data:top8.map(d=>d.accuracy),
          backgroundColor:'rgba(37,99,235,.72)',
          borderRadius:10
        },
        {
          label:'Weighted F1',
          data:top8.map(d=>d.f1),
          backgroundColor:'rgba(245,158,11,.82)',
          borderRadius:10
        }
      ]
    },
    options:baseOptions({
      plugins:{
        legend:{
          display:true,
          position:'bottom'
        }
      },
      scales:{
        y:{
          min:0.6,
          max:0.92,
          grid:{color:'rgba(100,116,139,.16)'}
        }
      }
    })
  });
}

function buildAnalysisCharts(){
  makeChart('chartError', {
    type:'bar',
    data:{
      labels:[
        'Neutral → Positive',
        'Positive → Neutral',
        'Negative → Neutral',
        'Neutral → Negative',
        'Positive → Negative',
        'Negative → Positive'
      ],
      datasets:[
        {
          label:'Jumlah Error',
          data:[43,38,11,15,8,9],
          backgroundColor:[
            COLORS.red,
            COLORS.amber,
            COLORS.blue,
            COLORS.violet,
            COLORS.cyan,
            COLORS.slate
          ],
          borderRadius:12,
          borderSkipped:false
        }
      ]
    },
    options:baseOptions({
      plugins:{
        legend:{display:false},
        tooltip:{
          callbacks:{
            label:(ctx)=>`${ctx.raw} kasus`
          }
        }
      }
    })
  });
}

function buildAllCharts(){
  buildOverviewCharts();
  buildDatasetCharts();
  buildExperimentCharts();
  buildBestCharts();
  buildAnalysisCharts();
}

function renderExperimentTable(filter='all'){
  const tbody = document.getElementById('experimentBody');
  if(!tbody) return;

  const data = sortedExperiments().filter(d=>{
    if(filter === 'all') return true;
    if(filter === 'smote') return d.balancing === 'SMOTE';
    return d.group === filter;
  });

  tbody.innerHTML = data.map((d,i)=>`
    <tr>
      <td>
        <div class="rank ${i === 0 ? 'top' : ''}">
          ${i+1}
        </div>
      </td>
      <td><b>${d.exp}</b></td>
      <td>${d.repr}</td>
      <td>${d.algo}</td>
      <td>
        <span class="chip ${d.balancing === 'SMOTE' ? 'green' : 'blue'}">
          ${d.balancing}
        </span>
      </td>
      <td>${fmt(d.accuracy)}</td>
      <td>${fmt(d.precision)}</td>
      <td>${fmt(d.recall)}</td>
      <td class="score">${fmt(d.f1)}</td>
      <td>
        <div class="bar">
          <span style="width:${pct(d.f1)};background:${barColor(d)}"></span>
        </div>
      </td>
    </tr>
  `).join('');
}

function initNavigation(){
  const navItems = document.querySelectorAll('.nav-item');
  const sections = document.querySelectorAll('.section');
  const pageLabel = document.getElementById('pageLabel');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');

  navItems.forEach(btn=>{
    btn.addEventListener('click',()=>{
      const target = btn.dataset.target;

      navItems.forEach(x=>x.classList.remove('active'));
      sections.forEach(x=>x.classList.remove('active'));

      btn.classList.add('active');
      document.getElementById(target)?.classList.add('active');

      if(pageLabel){
        pageLabel.textContent = btn.textContent.trim();
      }

      sidebar?.classList.remove('open');
      overlay?.classList.remove('show');

      setTimeout(buildAllCharts, 90);
    });
  });
}

function initMobile(){
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');

  document.getElementById('hamburger')?.addEventListener('click',()=>{
    sidebar?.classList.add('open');
    overlay?.classList.add('show');
  });

  overlay?.addEventListener('click',()=>{
    sidebar?.classList.remove('open');
    overlay.classList.remove('show');
  });
}

function initFilters(){
  const buttons = document.querySelectorAll('.filter-btn');

  buttons.forEach(btn=>{
    btn.addEventListener('click',()=>{
      buttons.forEach(x=>x.classList.remove('active'));
      btn.classList.add('active');
      renderExperimentTable(btn.dataset.filter);
    });
  });
}

function predictSentiment(text){
  const t = text.toLowerCase();

  const posWords = [
    'growth',
    'increase',
    'increased',
    'strong',
    'profit',
    'profits',
    'higher',
    'rose',
    'gain',
    'improved',
    'positive',
    'surplus',
    'earnings',
    'up',
    'record',
    'optimism'
  ];

  const negWords = [
    'fell',
    'fall',
    'decline',
    'declined',
    'loss',
    'losses',
    'lower',
    'down',
    'drop',
    'decreased',
    'weak',
    'negative',
    'risk',
    'restructuring',
    'cut',
    'debt',
    'crisis'
  ];

  let pos = 0;
  let neg = 0;

  posWords.forEach(w=>{
    if(t.includes(w)) pos += 1;
  });

  negWords.forEach(w=>{
    if(t.includes(w)) neg += 1;
  });

  if(pos > neg){
    return {
      label:'Positive',
      cls:'positive',
      conf:Math.min(93,65+pos*8),
      text:'Headline mengandung indikator positif seperti growth, profit, increase, atau earnings.'
    };
  }

  if(neg > pos){
    return {
      label:'Negative',
      cls:'negative',
      conf:Math.min(93,65+neg*8),
      text:'Headline mengandung indikator negatif seperti fell, loss, decline, lower, atau risk.'
    };
  }

  return {
    label:'Neutral',
    cls:'neutral',
    conf:72,
    text:'Headline lebih bersifat informatif dan tidak menunjukkan arah sentimen yang kuat.'
  };
}

function initDemo(){
  const input = document.getElementById('demoInput');
  const box = document.getElementById('predictionBox');
  const label = document.getElementById('predictionLabel');
  const text = document.getElementById('predictionText');

  document.getElementById('predictBtn')?.addEventListener('click',()=>{
    const value = input.value.trim();

    if(!value){
      box.className = 'prediction show';
      label.textContent = 'Input kosong';
      text.textContent = 'Masukkan satu headline berita terlebih dahulu.';
      return;
    }

    const pred = predictSentiment(value);

    box.className = `prediction show ${pred.cls}`;
    label.textContent = `${pred.label} · confidence demo ${pred.conf}%`;
    text.textContent = pred.text + ' Catatan: hasil ini hanya simulasi tampilan frontend, bukan inferensi model asli.';
  });

  document.getElementById('clearBtn')?.addEventListener('click',()=>{
    input.value = '';
    box.className = 'prediction';
  });

  document.querySelectorAll('.sample').forEach(btn=>{
    btn.addEventListener('click',()=>{
      input.value = btn.dataset.text;
      document.getElementById('predictBtn')?.click();
    });
  });
}

function init(){
  chartDefaults();
  renderExperimentTable();
  initNavigation();
  initMobile();
  initFilters();
  initDemo();
  buildAllCharts();

  window.addEventListener('resize',()=>{
    clearTimeout(window.__chartResizeTimer);
    window.__chartResizeTimer = setTimeout(buildAllCharts, 180);
  });
}

document.addEventListener('DOMContentLoaded', init);