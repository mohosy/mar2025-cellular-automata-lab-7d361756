var canvas = document.getElementById('board');
var ctx = canvas.getContext('2d');

var stepBtn = document.getElementById('step');
var runBtn = document.getElementById('run');
var stopBtn = document.getElementById('stop');
var randomBtn = document.getElementById('random');
var clearBtn = document.getElementById('clear');
var speedInput = document.getElementById('speed');
var statsEl = document.getElementById('stats');

var cellSize = 14;
var cols = Math.floor(canvas.width / cellSize);
var rows = Math.floor(canvas.height / cellSize);
var grid = makeGrid(rows, cols, 0);
var generation = 0;
var timer = null;

draw();

canvas.addEventListener('click', function (e) {
  var rect = canvas.getBoundingClientRect();
  var x = e.clientX - rect.left;
  var y = e.clientY - rect.top;

  var c = Math.floor((x / rect.width) * cols);
  var r = Math.floor((y / rect.height) * rows);

  if (r < 0 || c < 0 || r >= rows || c >= cols) return;
  grid[r][c] = grid[r][c] ? 0 : 1;
  draw();
});

stepBtn.onclick = function () {
  tick();
};

runBtn.onclick = function () {
  if (timer) return;
  startLoop();
};

stopBtn.onclick = function () {
  stopLoop();
};

randomBtn.onclick = function () {
  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) {
      grid[r][c] = Math.random() > 0.7 ? 1 : 0;
    }
  }
  generation = 0;
  draw();
};

clearBtn.onclick = function () {
  grid = makeGrid(rows, cols, 0);
  generation = 0;
  draw();
};

speedInput.oninput = function () {
  if (timer) {
    stopLoop();
    startLoop();
  }
};

function startLoop() {
  var delay = parseInt(speedInput.value, 10);
  timer = setInterval(function () {
    tick();
  }, delay);
}

function stopLoop() {
  if (!timer) return;
  clearInterval(timer);
  timer = null;
}

function tick() {
  var next = makeGrid(rows, cols, 0);

  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) {
      var n = neighbors(r, c);
      if (grid[r][c] === 1) {
        next[r][c] = n === 2 || n === 3 ? 1 : 0;
      } else {
        next[r][c] = n === 3 ? 1 : 0;
      }
    }
  }

  grid = next;
  generation += 1;
  draw();
}

function neighbors(r, c) {
  var count = 0;

  for (var dr = -1; dr <= 1; dr++) {
    for (var dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      var rr = r + dr;
      var cc = c + dc;
      if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
      count += grid[rr][cc];
    }
  }

  return count;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  var alive = 0;
  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) {
      var x = c * cellSize;
      var y = r * cellSize;

      ctx.strokeStyle = '#1f2937';
      ctx.strokeRect(x, y, cellSize, cellSize);

      if (grid[r][c] === 1) {
        alive += 1;
        ctx.fillStyle = '#34d399';
        ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
      }
    }
  }

  statsEl.textContent = 'Generation: ' + generation + ' | Alive: ' + alive;
}

function makeGrid(r, c, value) {
  var out = [];
  for (var i = 0; i < r; i++) {
    var row = [];
    for (var j = 0; j < c; j++) row.push(value);
    out.push(row);
  }
  return out;
}
