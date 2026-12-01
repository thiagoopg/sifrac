<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/services/api'
import { Plus, CheckCircle, XCircle, FileDown } from 'lucide-vue-next'
import { useAuth, PERFIS } from '@/lib/auth'
import { baixarMeuParecer, baixarParecerPorAluno } from '@/lib/relatorios'

const route = useRoute()
const { user: usuario, campusId } = useAuth()

const isAdministrador = computed(() => usuario.value?.perfil === PERFIS.ADMINISTRADOR)
const isCampusAdmin = computed(() => usuario.value?.perfil === PERFIS.ADMIN_CAMPUS)
const isAluno = computed(() => usuario.value?.perfil === PERFIS.ALUNO)

const podeAvaliar = computed(() => {
  const p = usuario.value?.perfil
  return p === PERFIS.COORDENADOR
})

const podeEmitirPdfAluno = computed(() => {
  const p = usuario.value?.perfil
  return [PERFIS.COORDENADOR, PERFIS.ADMIN_CAMPUS, PERFIS.ADMINISTRADOR].includes(p)
})

const gerandoMeuPdf = ref(false)
const gerandoAlunoPdfId = ref(null)
const relatorioErro = ref('')

const statusConfig = {
  PENDENTE: { class: 'bg-yellow-100 text-yellow-700', label: 'Pendente' },
  DEFERIDO: { class: 'bg-green-100 text-green-700', label: 'Deferido' },
  INDEFERIDO: { class: 'bg-red-100 text-red-700', label: 'Indeferido' },
  CANCELADO: { class: 'bg-gray-100 text-gray-500', label: 'Cancelado' },
}

const todosItems = ref([])
const campi = ref([])
const cursos = ref([])
const loading = ref(true)
const filtroStatus = ref('')
const filtroCampus = ref('')
const filtroCurso = ref('')
const busca = ref('')

const cursosParaFiltro = computed(() => {
  if (!filtroCampus.value) return cursos.value
  return cursos.value.filter(c => c.campusId === Number(filtroCampus.value))
})

watch(filtroCampus, () => {
  if (filtroCurso.value && !cursosParaFiltro.value.some(c => c.id === Number(filtroCurso.value))) {
    filtroCurso.value = ''
  }
})

const itens = computed(() => {
  let resultado = todosItems.value
  if (filtroStatus.value) {
    resultado = resultado.filter(s => s.status === filtroStatus.value)
  }
  if (filtroCampus.value) {
    resultado = resultado.filter(s => s.campusId === Number(filtroCampus.value))
  }
  if (filtroCurso.value) {
    resultado = resultado.filter(s => s.cursoId === Number(filtroCurso.value))
  }
  const termo = busca.value.trim().toLowerCase()
  if (termo) {
    resultado = resultado.filter(s =>
      s.nomeAluno?.toLowerCase().includes(termo) ||
      s.matriculaAluno?.toLowerCase().includes(termo) ||
      s.titulo?.toLowerCase().includes(termo) ||
      s.tipoHoraNome?.toLowerCase().includes(termo)
    )
  }
  return resultado
})

const avaliandoItem = ref(null)
const avaliacaoForm = ref({ horasDeferidas: null, status: 'DEFERIDO', justificativaCoordenador: '' })
const avaliacaoError = ref('')
const avaliacaoSaving = ref(false)
const avaliacaoModalOpen = ref(false)

// Nova solicitação state
const novaSolicitacaoModal = ref(false)
const createForm = ref({ tipoHoraId: null, titulo: '', horasSolicitadas: null, arquivo: null })
const createError = ref('')
const createSaving = ref(false)
const tiposHora = ref([])
const previewFile = ref(null)

function getMimeType(url) {
  if (!url) return 'application/pdf'
  const ext = url.split('?')[0].split('.').pop()?.toLowerCase()
  const mimeMap = {
    pdf: 'application/pdf',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    txt: 'text/plain'
  }
  return mimeMap[ext] || 'application/pdf'
}

async function carregar() {
  loading.value = true
  try {
    const requisicoes = [
      api.get('/solicitacoes/meu', { params: { userId: usuario.value?.id } })
    ]
    if (isAdministrador.value) {
      requisicoes.push(api.get('/cursos'), api.get('/campuses'))
    } else if (isCampusAdmin.value && campusId.value) {
      requisicoes.push(api.get('/cursos', { params: { campusId: campusId.value } }))
    }

    const [res, cursoRes, campusRes] = await Promise.all(requisicoes)
    todosItems.value = res.data || []
    if (cursoRes) cursos.value = (cursoRes.data || []).filter(c => c.ativo)
    if (campusRes) campi.value = campusRes.data || []

    if (route.query.avaliar && podeAvaliar.value) {
      const alvo = todosItems.value.find(s => String(s.id) === String(route.query.avaliar) && s.status === 'PENDENTE')
      if (alvo) openAvaliacao(alvo)
    }
  } finally {
    loading.value = false
  }
}

function openAvaliacao(item, statusInicial = 'DEFERIDO') {
  avaliandoItem.value = item
  avaliacaoForm.value = { horasDeferidas: null, status: statusInicial, justificativaCoordenador: '' }
  avaliacaoError.value = ''
  avaliacaoModalOpen.value = true
}

async function emitirMeuPdf() {
  relatorioErro.value = ''
  gerandoMeuPdf.value = true
  try {
    await baixarMeuParecer()
  } catch (e) {
    relatorioErro.value = 'Não foi possível gerar seu parecer em PDF.'
    console.error(e)
  } finally {
    gerandoMeuPdf.value = false
  }
}

async function emitirPdfAluno(item) {
  if (!item?.alunoId) return
  relatorioErro.value = ''
  gerandoAlunoPdfId.value = item.alunoId
  try {
    await baixarParecerPorAluno(item.alunoId, item.matriculaAluno)
  } catch (e) {
    relatorioErro.value = 'Não foi possível gerar o parecer em PDF do aluno.'
    console.error(e)
  } finally {
    gerandoAlunoPdfId.value = null
  }
}

async function salvarAvaliacao() {
  avaliacaoError.value = ''
  if (!avaliacaoForm.value.horasDeferidas && avaliacaoForm.value.status === 'DEFERIDO') {
    avaliacaoError.value = 'Informe as horas deferidas.'
    return
  }
  if (avaliacaoForm.value.status === 'INDEFERIDO' && !avaliacaoForm.value.justificativaCoordenador.trim()) {
    avaliacaoError.value = 'Justificativa é obrigatória para indeferimento.'
    return
  }
  avaliacaoSaving.value = true
  try {
    await api.put(`/solicitacoes/${avaliandoItem.value.id}/avaliar`, {
      coordenadorId: usuario.value.id,
      horasDeferidas: avaliacaoForm.value.status === 'DEFERIDO' ? avaliacaoForm.value.horasDeferidas : 0,
      status: avaliacaoForm.value.status,
      observacao: avaliacaoForm.value.justificativaCoordenador,
      justificativaCoordenador: avaliacaoForm.value.justificativaCoordenador
    })
    avaliacaoModalOpen.value = false
    await carregar()
  } catch (e) {
    avaliacaoError.value = e.response?.data?.message || 'Erro ao avaliar solicitação.'
  } finally {
    avaliacaoSaving.value = false
  }
}

async function openNovaSolicitacao() {
  createError.value = ''
  createForm.value = { tipoHoraId: null, titulo: '', horasSolicitadas: null, arquivo: null }
  novaSolicitacaoModal.value = true
  // Busca os tipos de hora do curso
  try {
    const tiposRes = await api.get('/tipos-hora', { params: { cursoId: usuario.value.cursoId } })
    tiposHora.value = tiposRes.data
  } catch (e) {
    createError.value = 'Não foi possível carregar os tipos de hora disponíveis.'
  }
}

async function criarSolicitacao() {
  createError.value = ''
  if (!createForm.value.tipoHoraId) {
    createError.value = 'Selecione um tipo de hora complementar.'
    return
  }
  if (!createForm.value.titulo?.trim()) {
    createError.value = 'Informe o título da atividade.'
    return
  }
  if (!createForm.value.horasSolicitadas || createForm.value.horasSolicitadas < 1) {
    createError.value = 'Informe a quantidade de horas solicitadas.'
    return
  }
  createSaving.value = true
  try {
    const formData = new FormData()
    formData.append('tipoHoraId', createForm.value.tipoHoraId)
    formData.append('titulo', createForm.value.titulo.trim())
    formData.append('horasSolicitadas', createForm.value.horasSolicitadas)
    if (createForm.value.arquivo) {
      formData.append('arquivo', createForm.value.arquivo)
    }
    await api.post('/solicitacoes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    novaSolicitacaoModal.value = false
    await carregar()
  } catch (e) {
    createError.value = e.response?.data?.message || 'Erro ao criar solicitação.'
  } finally {
    createSaving.value = false
  }
}

const tipoSelecionadoDescricao = computed(() => {
  if (!createForm.value.tipoHoraId) return ''
  const encontrado = tiposHora.value.find(t => t.id === createForm.value.tipoHoraId)
  return encontrado?.descricao || ''
})

function formatarData(data) {
  if (!data) return '-'
  return new Date(data).toLocaleDateString('pt-BR')
}

onMounted(carregar)
</script>

<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Solicitações</h1>
      <div v-if="usuario?.perfil === PERFIS.ALUNO" class="flex items-center gap-2">
        <button
          data-testid="botao-emitir-meu-pdf"
          :disabled="gerandoMeuPdf"
          class="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#399c3c] text-[#195128] hover:bg-green-50 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
          @click="emitirMeuPdf()"
        >
          <FileDown class="w-4 h-4" />
          {{ gerandoMeuPdf ? 'Gerando...' : 'Emitir PDF' }}
        </button>
        <button
          data-testid="botao-nova-solicitacao"
          class="inline-flex items-center gap-2 px-4 py-2 bg-[#399c3c] hover:bg-[#195128] text-white rounded-lg text-sm font-medium transition-colors"
          @click="openNovaSolicitacao()"
        >
          <Plus class="w-4 h-4" />
          Nova Solicitação
        </button>
      </div>
    </div>

    <div v-if="relatorioErro" class="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
      {{ relatorioErro }}
    </div>

    <div class="flex gap-2 mb-4">
      <button
        @click="filtroStatus=''"
        :data-testid="filtroStatus === '' ? 'filtro-todos-active' : 'filtro-todos'"
        :class="['px-3 py-1.5 rounded-lg text-sm font-medium transition-colors', !filtroStatus ? 'bg-[#195128] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300']"
      >
        Todos
      </button>
      <button
        @click="filtroStatus='PENDENTE'"
        :data-testid="filtroStatus === 'PENDENTE' ? 'filtro-pendentes-active' : 'filtro-pendentes'"
        :class="['px-3 py-1.5 rounded-lg text-sm font-medium transition-colors', filtroStatus==='PENDENTE' ? 'bg-[#F7C514] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-yellow-300']"
      >
        Pendentes
      </button>
      <button
        @click="filtroStatus='DEFERIDO'"
        :data-testid="filtroStatus === 'DEFERIDO' ? 'filtro-deferidas-active' : 'filtro-deferidas'"
        :class="['px-3 py-1.5 rounded-lg text-sm font-medium transition-colors', filtroStatus==='DEFERIDO' ? 'bg-[#399c3c] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-green-300']"
      >
        Deferidas
      </button>
      <button
        @click="filtroStatus='INDEFERIDO'"
        :data-testid="filtroStatus === 'INDEFERIDO' ? 'filtro-indeferidas-active' : 'filtro-indeferidas'"
        :class="['px-3 py-1.5 rounded-lg text-sm font-medium transition-colors', filtroStatus==='INDEFERIDO' ? 'bg-[#ca1e25] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-red-300']"
      >
        Indeferidas
      </button>
    </div>

    <div class="bg-white rounded-xl border border-gray-100 shadow-sm">
      <div v-if="!isAluno" class="p-4 border-b border-gray-100 flex flex-wrap gap-3">
        <input
          v-model="busca"
          type="text"
          data-testid="input-busca-solicitacao"
          placeholder="Buscar por aluno, matrícula ou atividade..."
          class="flex-1 min-w-[220px] px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#399c3c]"
        />
        <select
          v-if="isAdministrador"
          v-model="filtroCampus"
          data-testid="filtro-campus-solicitacoes"
          class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#399c3c]"
        >
          <option value="">Todos os campi</option>
          <option v-for="campus in campi" :key="campus.id" :value="campus.id">
            {{ campus.nome }} ({{ campus.sigla }})
          </option>
        </select>
        <select
          v-if="isAdministrador || isCampusAdmin"
          v-model="filtroCurso"
          data-testid="filtro-curso-solicitacoes"
          class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#399c3c]"
        >
          <option value="">Todos os cursos</option>
          <option v-for="curso in cursosParaFiltro" :key="curso.id" :value="curso.id">
            {{ curso.nome }}{{ isAdministrador && curso.campusSigla ? ` (${curso.campusSigla})` : '' }}
          </option>
        </select>
      </div>

      <div v-if="loading" class="p-8 text-center">
        <div class="animate-spin w-6 h-6 border-2 border-green-200 border-t-[#399c3c] rounded-full mx-auto" />
      </div>
      <div v-else class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="bg-gray-50 border-b border-gray-100">
          <tr>
            <th class="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aluno / Curso</th>
            <th class="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Atividade / Tipo</th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Horas</th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Anexo</th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Status</th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Data</th>
            <th class="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Ações</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-50">
          <tr v-for="item in itens" :key="item.id" class="hover:bg-gray-50">
            <td class="px-5 py-3.5 min-w-[190px]">
              <p class="font-medium text-gray-900 leading-snug">{{ item.nomeAluno }}</p>
              <p class="text-xs text-gray-500 mt-0.5 leading-snug">
                {{ item.cursoNome }}{{ item.campusSigla ? ` (${item.campusSigla})` : '' }}
              </p>
            </td>
            <td class="px-5 py-3.5 min-w-[210px]">
              <p class="font-medium text-gray-800 leading-snug">{{ item.titulo || '-' }}</p>
              <p class="text-xs text-gray-500 mt-0.5 leading-snug">{{ item.tipoHoraNome }}</p>
            </td>
            <td class="px-4 py-3.5 text-gray-800 font-medium whitespace-nowrap">
              <span>{{ item.horasSolicitadas }}h</span>
              <span
                v-if="item.status === 'DEFERIDO' && item.horasDeferidas != null && item.horasDeferidas !== item.horasSolicitadas"
                class="block text-[11px] text-green-700 font-normal"
              >
                ({{ item.horasDeferidas }}h def.)
              </span>
            </td>
            <td class="px-4 py-3.5 max-w-[170px]">
              <a
                v-if="item.anexos?.length"
                @click.prevent="previewFile = item.anexos[0].urlArquivo"
                :title="item.anexos[0].nomeArquivo"
                class="block truncate text-[#399c3c] hover:text-[#195128] text-xs underline cursor-pointer"
              >
                {{ item.anexos[0].nomeArquivo }}
              </a>
              <span v-else class="text-gray-400 text-xs">-</span>
            </td>
            <td class="px-4 py-3.5 whitespace-nowrap">
              <span :class="['inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium', statusConfig[item.status]?.class || 'bg-gray-100 text-gray-700']">
                {{ statusConfig[item.status]?.label || item.status }}
              </span>
            </td>
            <td class="px-4 py-3.5 text-gray-500 text-xs whitespace-nowrap">{{ formatarData(item.dataSolicitacao) }}</td>
            <td class="px-5 py-3.5 text-left whitespace-nowrap">
              <div class="inline-flex items-center gap-2.5">
                <RouterLink
                  :to="{ name: 'Audit', params: { id: item.id } }"
                  data-testid="ver-historico"
                  class="text-[#399c3c] hover:text-[#195128] underline text-xs whitespace-nowrap"
                >
                  Ver histórico
                </RouterLink>
                <button
                  v-if="podeEmitirPdfAluno && item.alunoId"
                  @click="emitirPdfAluno(item)"
                  :disabled="gerandoAlunoPdfId === item.alunoId"
                  data-testid="emitir-parecer-pdf"
                  title="Emitir PDF"
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-green-50 text-[#195128] hover:bg-[#399c3c] hover:text-white transition-colors disabled:opacity-50"
                >
                  <FileDown class="w-3.5 h-3.5" />
                  Emitir PDF
                </button>
                <button
                  v-if="podeAvaliar && item.status === 'PENDENTE'"
                  @click="openAvaliacao(item, 'DEFERIDO')"
                  class="p-1 text-[#399c3c] hover:text-[#195128] transition-colors"
                  title="Deferir"
                >
                  <CheckCircle class="w-4 h-4" />
                </button>
                <button
                  v-if="podeAvaliar && item.status === 'PENDENTE'"
                  @click="openAvaliacao(item, 'INDEFERIDO')"
                  class="p-1 text-[#ca1e25] hover:text-red-700 transition-colors"
                  title="Indeferir"
                >
                  <XCircle class="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      </div>
      <div v-if="!loading && itens.length === 0" class="p-8 text-center text-gray-500 text-sm">
        Nenhuma solicitação encontrada.
      </div>
    </div>

    <!-- Modal Avaliação -->
    <div
      v-if="avaliacaoModalOpen"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      @click.self="avaliacaoModalOpen = false"
      @keydown.escape="avaliacaoModalOpen = false"
    >
      <div class="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-1">Avaliar Solicitação</h2>
        <p class="text-sm text-gray-500 mb-4">
          {{ avaliandoItem?.nomeAluno }} - {{ avaliandoItem?.tipoHoraNome }} ({{ avaliandoItem?.horasSolicitadas }}h)
        </p>

        <div v-if="avaliacaoError" class="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {{ avaliacaoError }}
        </div>

        <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
        <select
          v-model="avaliacaoForm.status"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#399c3c] mb-3"
        >
          <option value="DEFERIDO">Deferir</option>
          <option value="INDEFERIDO">Indeferir</option>
        </select>

        <label class="block text-sm font-medium text-gray-700 mb-1">
          Horas deferidas
          <span v-if="avaliacaoForm.status === 'INDEFERIDO'" class="text-gray-400 font-normal">(não aplicável)</span>
        </label>
        <input
          v-if="avaliacaoForm.status === 'DEFERIDO'"
          v-model.number="avaliacaoForm.horasDeferidas"
          type="number"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#399c3c] mb-3"
          placeholder="Quantas horas serão deferidas?"
        />

        <label class="block text-sm font-medium text-gray-700 mb-1">
          Justificativa
          <span v-if="avaliacaoForm.status === 'INDEFERIDO'" class="text-red-500">*</span>
        </label>
        <textarea
          v-model="avaliacaoForm.justificativaCoordenador"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm min-h-[80px] focus:outline-none focus:ring-2 focus:ring-[#399c3c] mb-6"
          placeholder="Justificativa da avaliação..."
        />

        <div class="flex justify-end gap-2">
          <button
            class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
            @click="avaliacaoModalOpen = false"
          >
            Cancelar
          </button>
          <button
            class="px-4 py-2 bg-[#399c3c] text-white rounded-lg text-sm font-medium hover:bg-[#195128] transition-colors disabled:opacity-50"
            @click="salvarAvaliacao"
            :disabled="avaliacaoSaving"
          >
            {{ avaliacaoSaving ? 'Avaliando...' : 'Confirmar' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Nova Solicitação -->
    <div
      v-if="novaSolicitacaoModal"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      @click.self="novaSolicitacaoModal = false"
      @keydown.escape="novaSolicitacaoModal = false"
    >
      <div class="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-1">Nova Solicitação</h2>
        <p class="text-sm text-gray-500 mb-4">
          Preencha os dados abaixo para solicitar horas complementares.
        </p>

        <div v-if="createError" class="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {{ createError }}
        </div>

        <label class="block text-sm font-medium text-gray-700 mb-1">
          Título da Atividade *
        </label>
        <input
          v-model.trim="createForm.titulo"
          type="text"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#399c3c] mb-3"
          placeholder="Ex: Curso de Extensão em Java - 20h"
        />

        <label class="block text-sm font-medium text-gray-700 mb-1">
          Tipo de Hora Complementar *
        </label>
        <select
          v-model="createForm.tipoHoraId"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#399c3c] mb-3"
        >
          <option value="" disabled>Selecione o tipo de hora</option>
          <option v-for="tipo in tiposHora" :key="tipo.id" :value="tipo.id">
            {{ tipo.nome }} (máx. {{ tipo.cargaHorariaMaxima }}h)
          </option>
        </select>

        <div
          v-if="tipoSelecionadoDescricao"
          data-testid="descricao-tipo-selecionado"
          class="mb-3 p-2.5 bg-green-50/70 border border-green-200 rounded-lg text-xs text-gray-700 leading-relaxed"
        >
          {{ tipoSelecionadoDescricao }}
        </div>

        <label class="block text-sm font-medium text-gray-700 mb-1">
          Horas solicitadas *
        </label>
        <input
          v-model.number="createForm.horasSolicitadas"
          type="number"
          min="1"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#399c3c] mb-3"
          placeholder="Quantas horas deseja solicitar?"
        />

        <label class="block text-sm font-medium text-gray-700 mb-1">
          Anexo / Certificado
          <span class="text-gray-400 font-normal">(opcional - apenas PDF)</span>
        </label>
        <input
          type="file"
          accept=".pdf"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#399c3c] mb-6"
          @change="createForm.arquivo = $event.target.files[0] || null"
        />

        <div class="flex justify-end gap-2">
          <button
            class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
            @click="novaSolicitacaoModal = false"
          >
            Cancelar
          </button>
          <button
            class="px-4 py-2 bg-[#399c3c] text-white rounded-lg text-sm font-medium hover:bg-[#195128] transition-colors disabled:opacity-50"
            @click="criarSolicitacao"
            :disabled="createSaving"
          >
            {{ createSaving ? 'Criando...' : 'Solicitar' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Visualizar Anexo -->
    <div
      v-if="previewFile"
      class="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
      @click.self="previewFile = null"
      @keydown.escape.window="previewFile = null"
    >
      <div class="bg-white rounded-xl shadow-xl w-full max-w-4xl mx-4 h-[85vh] flex flex-col">
        <div class="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 class="text-lg font-semibold text-gray-900 truncate">Visualizar Anexo</h2>
          <button @click="previewFile = null" class="text-gray-400 hover:text-gray-600 transition-colors text-2xl leading-none">&times;</button>
        </div>
        <div class="flex-1 overflow-hidden">
          <iframe
            :src="previewFile"
            class="w-full h-full border-0"
           :type="getMimeType(previewFile)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
