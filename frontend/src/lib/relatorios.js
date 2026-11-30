import api from '@/services/api'

function extrairNomeArquivo(headers, padrao) {
  const disposition = headers?.['content-disposition'] || headers?.['Content-Disposition']
  if (!disposition) return padrao

  const utf8Match = disposition.match(/filename\*=UTF-8''([^;\n]+)/i)
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim().replace(/^"|"$/g, ''))
    } catch {
      // ignora erro de decode e tenta fallback
    }
  }

  const normalMatch = disposition.match(/filename="?([^";\n]+)"?/i)
  if (normalMatch?.[1]) {
    return normalMatch[1].trim()
  }

  return padrao
}

function dispararDownloadBlob(data, nomeArquivo) {
  const blob = new Blob([data], { type: 'application/pdf' })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', nomeArquivo)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}

export async function baixarParecerPorAluno(alunoId, matricula = '') {
  const sufixo = matricula ? `-${matricula}` : `-${alunoId}`
  const padrao = `parecer-atividades-complementares${sufixo}.pdf`
  const response = await api.get(`/relatorios/alunos/${alunoId}/pdf`, {
    responseType: 'blob'
  })
  const nomeArquivo = extrairNomeArquivo(response.headers, padrao)
  dispararDownloadBlob(response.data, nomeArquivo)
}

export async function baixarMeuParecer() {
  const padrao = 'parecer-atividades-complementares.pdf'
  const response = await api.get('/relatorios/meu/pdf', {
    responseType: 'blob'
  })
  const nomeArquivo = extrairNomeArquivo(response.headers, padrao)
  dispararDownloadBlob(response.data, nomeArquivo)
}
