let bets = JSON.parse(localStorage.getItem('bets') || '[]');
const totalProfitEl = document.getElementById('totalProfit');
const winRateEl = document.getElementById('winRate');
const betList = document.getElementById('betList');
const ctx = document.getElementById('profitChart').getContext('2d');
let chart = null;

function saveBets() { localStorage.setItem('bets', JSON.stringify(bets)); }

function updateSummary() {
    let total = 0; let won = 0; let finished = 0;
    bets.forEach(b => {
        if(b.result==='won'){ total += (b.odds*b.stake)-b.stake; won++; finished++; }
        else if(b.result==='lost'){ total -= b.stake; finished++; }
        else { total +=0; }
    });
    totalProfitEl.textContent = total.toFixed(2);
    winRateEl.textContent = finished>0 ? ((won/finished)*100).toFixed(0) : 0;
}

function renderBets() {
    betList.innerHTML = '';
    bets.slice().reverse().forEach((b,i)=>{
        const li = document.createElement('li');
        li.textContent = b.event + ' ('+b.sport+')';
        const profit = (b.result==='won'?(b.odds*b.stake-b.stake):b.result==='lost'? -b.stake:0);
        const span = document.createElement('span');
        span.textContent = profit.toFixed(2)+' €';
        span.style.color = profit>=0?'#0f9d58':'#f44336';
        li.appendChild(span);
        betList.appendChild(li);
    });
}

function updateChart() {
    const sorted = bets.slice().sort((a,b)=>new Date(a.date)-new Date(b.date));
    let cum = 0; let data=[];
    sorted.forEach((b)=>{ cum += (b.result==='won'? (b.odds*b.stake-b.stake) : b.result==='lost'? -b.stake:0); data.push(cum); });
    if(chart) chart.destroy();
    chart = new Chart(ctx,{type:'line',data:{labels:data.map((_,i)=>i+1),datasets:[{label:'Kumulatív profit',data, borderColor:'#0f9d58',backgroundColor:'rgba(15,157,88,0.2)'}]},options:{responsive:true,plugins:{legend:{display:false}}}});
}

function addBet() {
    const bet = {
        sport: document.getElementById('sport').value,
        event: document.getElementById('event').value,
        odds: parseFloat(document.getElementById('odds').value),
        stake: parseFloat(document.getElementById('stake').value),
        result: document.getElementById('result').value,
        date: new Date()
    };
    bets.push(bet);
    saveBets(); updateSummary(); renderBets(); updateChart();
}

document.getElementById('saveBet').addEventListener('click', addBet);
updateSummary(); renderBets(); updateChart();
