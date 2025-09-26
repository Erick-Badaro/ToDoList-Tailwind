import "./style.css";

const clockEl = document.getElementById("clockHeader");

function pad(n) {
  return String(n).padStart(2, "0");
}

function formatTimeHHMMSS(d) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatarDataDDMMYYYY_HHMM(isoString) {
  const d = new Date(isoString);
  const dia = pad(d.getDate());
  const mes = pad(d.getMonth() + 1);
  const ano = d.getFullYear();
  const horaMin = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return `${dia}/${mes}/${ano} ${horaMin}`;
}

function updateClock() {
  if (clockEl) {
    clockEl.textContent = formatTimeHHMMSS(new Date());
  }
}
updateClock();
setInterval(updateClock, 1000);



                        // ===== SALVAR =====
const salvarTarefa = () => {
  const inputTitulo = document.getElementById("task-title");
  const inputDescricao = document.getElementById("task-description");

  const titulo = inputTitulo.value.trim();
  const descricao = inputDescricao.value.trim();

  if (titulo === "") {
    alert("O título não pode ser vazio!");
    inputTitulo.focus();
    return false;
  }

  if (descricao === "") {
    alert("A descrição não pode ser vazia!");
    inputDescricao.focus();
    return false;
  }

  const task = {
    id: Date.now(),
    titulo,
    descricao,
    data: new Date().toISOString(),
    isPending: true,
  };

  const tarefas = JSON.parse(localStorage.getItem("tasks")) || [];
  tarefas.push(task);
  localStorage.setItem("tasks", JSON.stringify(tarefas));

  inputTitulo.value = "";
  inputDescricao.value = "";

  return true;
};

// ================= MODAL ADD =================

const addNewTask = () => {
  const btnNewTask = document.getElementById("headerNewTask");
  const modalRoot = document.getElementById("modal-root");

  btnNewTask.addEventListener("click", () => {
    const modalHTML = `
      <div id="task-modal-overlay" class="fixed inset-0 bg-transparent flex items-center justify-center z-50 transition-opacity duration-300">
        <div class="bg-white rounded-xl shadow-2xl p-6 w-11/12 max-w-lg">
          <h2 class="text-2xl font-bold mb-6 text-gray-800">Nova Tarefa</h2>
          <div class="mb-4">
            <label for="task-title" class="block text-gray-700 font-semibold mb-2">Título</label>
            <input type="text" id="task-title" placeholder="Título da tarefa" 
                   class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 transition duration-150">
          </div>
          <div class="mb-6">
            <label for="task-description" class="block text-gray-700 font-semibold mb-2">Descrição</label>
            <textarea id="task-description" rows="4" placeholder="Descrição da tarefa" 
                      class="w-full px-4 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-sky-500 transition duration-150"></textarea>
          </div>
          <div class="flex justify-end gap-3">
            <button id="btn-voltar" class="flex items-center gap-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg shadow transition duration-150">Voltar</button>
            <button id="btn-salvar" class="flex items-center gap-1 px-4 py-2 bg-green-600 hover:bg-sky-600 text-white rounded-lg shadow transition duration-150">Salvar</button>
          </div>
        </div>
      </div>
    `;
    modalRoot.innerHTML = modalHTML;

    const closeModal = () => (modalRoot.innerHTML = "");

    document.getElementById("btn-voltar").addEventListener("click", closeModal);
    document.getElementById("btn-salvar").addEventListener("click", () => {
      if (salvarTarefa()) {
        closeModal();
        renderTarefas();
      }
    });
  });
};


// ================= MODAL CONFIRMAÇÃO =================
const abrirModalConfirmacao = (mensagem, onConfirm) => {
  const modal = document.createElement("div");
  modal.className =
    "fixed inset-0 bg-transparent flex items-center justify-center z-50 transition-opacity duration-300";

  modal.innerHTML = `
    <div class="bg-white rounded-xl p-6 w-11/12 max-w-sm text-center">
      <h2 class="text-xl font-bold mb-4">Atenção!</h2>
      <p class="mb-6">${mensagem}</p>
      <div class="flex justify-center gap-4">
        <button id="cancelar-btn" class="px-4 py-2 bg-gray-400 text-white rounded-lg">Cancelar</button>
        <button id="confirmar-btn" class="px-4 py-2 bg-green-600 text-white rounded-lg">Confirmar</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector("#cancelar-btn").addEventListener("click", () => {
    document.body.removeChild(modal);
  });

  modal.querySelector("#confirmar-btn").addEventListener("click", () => {
    onConfirm();
    document.body.removeChild(modal);
  });
};

// ================= RENDER =================

const renderTarefas = (filtro = "todas") => {
  let tarefas = JSON.parse(localStorage.getItem("tasks")) || [];

  if (filtro === "pendentes") {
    tarefas = tarefas.filter((t) => t.isPending);
  } else if (filtro === "concluidas") {
    tarefas = tarefas.filter((t) => !t.isPending);
  }

  const tbody = document.getElementById("task-table-body");
  tbody.innerHTML = "";

  tarefas.forEach((task) => {
    const tr = document.createElement("tr");
    tr.className = "border-b";

    if (!task.isPending) {
      tr.classList.add("bg-green-300");
    }

    tr.innerHTML = `
      <td class="px-4 py-2">${task.titulo}</td>
      <td class="px-4 py-2">${task.descricao}</td>
      <td class="px-4 py-2">${formatarDataDDMMYYYY_HHMM(task.data)}</td>
      <td class="px-4 py-2">${task.isPending ? "Pendente" : "Concluída"}</td>
      <td class="px-4 py-2 flex gap-2">
        <button class="btn-excluir bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600" data-id="${task.id}">Excluir</button>
        ${
          task.isPending
            ? `<button class="btn-concluir bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600" data-id="${task.id}">Concluir</button>`
            : `<button class="bg-gray-300 text-gray-500 px-3 py-1 rounded cursor-not-allowed">Concluída</button>`
        }
      </td>
    `;

    tbody.appendChild(tr);
  });

  // EVENTOS  
  document.querySelectorAll(".btn-excluir").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id);
      abrirModalConfirmacao("Tem certeza que deseja excluir esta tarefa?", () =>
        excluirTarefa(id)
      );
    });
  });

  document.querySelectorAll(".btn-concluir").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id);
      abrirModalConfirmacao("Deseja marcar esta tarefa como concluída?", () =>
        concluirTarefa(id)
      );
    });
  });
};

// ================= AÇÕES =================

const excluirTarefa = (id) => {
  const tarefas = JSON.parse(localStorage.getItem("tasks")) || [];
  const novasTarefas = tarefas.filter((task) => task.id !== id);
  localStorage.setItem("tasks", JSON.stringify(novasTarefas));
  renderTarefas();
};

const concluirTarefa = (id) => {
  const tarefas = JSON.parse(localStorage.getItem("tasks")) || [];
  tarefas.forEach((task) => {
    if (task.id === id) task.isPending = false;
  });
  localStorage.setItem("tasks", JSON.stringify(tarefas));
  renderTarefas();
};

// ================= FILTROS =================
document.getElementById("filtro-todas").addEventListener("click", () =>
  renderTarefas("todas")
);
document.getElementById("filtro-pendentes").addEventListener("click", () =>
  renderTarefas("pendentes")
);
document.getElementById("filtro-concluidas").addEventListener("click", () =>
  renderTarefas("concluidas")
);


addNewTask();
renderTarefas();
