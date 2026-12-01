<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import api from '@/services/api'
import { Plus, Eye, Trash2, FileDown } from 'lucide-vue-next'
import { baixarParecerPorAluno } from '@/lib/relatorios'

const itens = ref([])
const loading = ref(true)
const busca = ref('')
const filtroCampus = ref('')
const filtroCurso = ref('')
const campi = ref([])
const cursos = ref([])
const gerandoPdfId = ref(null)
const erroRelatorio = ref('')

const cursosParaFiltro = computed(() => {
  if (!filtroCampus.value) return cursos.value
  return cursos.value.filter(c => c.campusId === Number(filtroCampus.value))
})

watch(filtroCampus, () => {
  if (filtroCurso.value && !cursosParaFiltro.value.some(c => c.id === Number(filtroCurso.value))) {
    filtroCurso.value = ''
  }
})

const itensFiltrados = computed(() => {
  let resultado = itens.value
  if (busca.value) {
    const termo = busca.value.toLowerCase()
    resultado = resultado.filter(item =>
      item.nomeUsuario?.toLowerCase().includes(termo) ||
      item.emailUsuario?.toLowerCase().includes(termo) ||
      item.matricula?.toLowerCase().includes(termo)
    )
  }
  if (filtroCampus.value) {
    resultado = resultado.filter(item => item.campusId === Number(filtroCampus.value))
  }
  if (filtroCurso.value) {
    resultado = resultado.filter(item => item.cursoId === Number(filtroCurso.value))
  }
  return resultado
})

async function emitirPdf(aluno) {
  erroRelatorio.value = ''
  gerandoPdfId.value = aluno.id
  try {
    await baixarParecerPorAluno(aluno.id, aluno.matricula)
  } catch (e) {
    erroRelatorio.value = 'Não foi possível gerar o parecer em PDF do aluno.'
    console.error(e)
  } finally {
    gerandoPdfId.value = null
  }
}

onMounted(async () => {
  try {
    const [alunosRes, campusRes, cursosRes] = await Promise.all([
      api.get('/alunos'),
      api.get('/campuses'),
      api.get('/cursos')
    ])
    itens.value = alunosRes.data || []
    campi.value = campusRes.data || []
    cursos.value = (cursosRes.data || []).filter(c => c.ativo)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Alunos</h1>
      <button class="inline-flex items-center gap-2 px-4 py-2 bg-[#399c3c] hover:bg-[#195128] text-white rounded-lg text-sm font-medium transition-colors">
        <Plus class="w-4 h-4" />
        Novo Aluno
      </button>
    </div>

    <div v-if="erroRelatorio" class="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
      {{ erroRelatorio }}
    </div>

    <div class="bg-white rounded-xl border border-gray-100 shadow-sm">
      <div class="p-4 border-b border-gray-100 flex flex-wrap gap-3">
        <input
          v-model="busca"
          type="text"
          data-testid="input-busca-aluno"
          placeholder="Buscar aluno..."
          class="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#399c3c]"
        />
        <select
          v-model="filtroCampus"
          data-testid="select-campus"
          class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#399c3c]"
        >
          <option value="">Todos os campi</option>
          <option v-for="campus in campi" :key="campus.id" :value="campus.id">{{ campus.sigla }}</option>
        </select>
        <select
          v-model="filtroCurso"
          data-testid="select-curso-aluno"
          class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#399c3c]"
        >
          <option value="">Todos os cursos</option>
          <option v-for="curso in cursosParaFiltro" :key="curso.id" :value="curso.id">
            {{ curso.nome }}{{ curso.campusSigla ? ` (${curso.campusSigla})` : '' }}
          </option>
        </select>
      </div>
      <div v-if="loading" class="p-8 text-center">
        <div class="animate-spin w-6 h-6 border-2 border-green-200 border-t-[#399c3c] rounded-full mx-auto" />
      </div>
      <table v-else class="w-full text-sm" data-testid="tabela-alunos">
        <thead class="bg-gray-50 border-b border-gray-100">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Matrícula</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Curso</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Horas Deferidas</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Ações</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-50">
          <tr v-for="item in itensFiltrados" :key="item.id" class="hover:bg-gray-50">
            <td class="px-6 py-4">
              <p class="font-medium text-gray-900">{{ item.nomeUsuario }}</p>
              <p class="text-xs text-gray-500">{{ item.emailUsuario }}</p>
            </td>
            <td class="px-6 py-4 font-mono text-gray-600 text-xs">{{ item.matricula }}</td>
            <td class="px-6 py-4 text-gray-600">
              {{ item.cursoNome }}{{ item.campusSigla ? ` (${item.campusSigla})` : '' }}
            </td>
            <td class="px-6 py-4">
              <div class="flex items-center gap-2">
                <span class="font-medium text-gray-800">{{ item.horasDeferidas ?? 0 }}h / {{ item.cargaHorariaExigida ?? 0 }}h</span>
                <span
                  v-if="(item.cargaHorariaExigida ?? 0) > 0 && (item.horasDeferidas ?? 0) >= item.cargaHorariaExigida"
                  class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-green-100 text-green-700"
                >
                  Concluído
                </span>
              </div>
            </td>
            <td class="px-6 py-4 text-left whitespace-nowrap">
              <div class="inline-flex items-center gap-2">
                <button
                  @click="emitirPdf(item)"
                  :disabled="gerandoPdfId === item.id"
                  data-testid="emitir-pdf-aluno"
                  title="Emitir PDF"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-green-50 text-[#195128] hover:bg-[#399c3c] hover:text-white transition-colors disabled:opacity-50"
                >
                  <FileDown class="w-3.5 h-3.5" />
                  {{ gerandoPdfId === item.id ? 'Gerando...' : 'Emitir PDF' }}
                </button>
                <button class="p-1 text-gray-400 hover:text-[#399c3c] transition-colors">
                  <Eye class="w-4 h-4" />
                </button>
                <button class="p-1 text-gray-400 hover:text-red-600 transition-colors">
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
