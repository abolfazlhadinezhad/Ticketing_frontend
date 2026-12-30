import { apiRequest, attachmentBody } from './client.js'
import { getCsrfToken, sessionRequest } from './auth.api.js'

function faqRequest(path, { signedIn = false, ...options } = {}) {
  const request = signedIn ? sessionRequest : apiRequest
  return request('faq/' + path, options)
}

export function getFaqCategories(_params, options) {
  return faqRequest('categories/', options)
}

export function getFaqPosts(params, options) {
  return faqRequest('posts/?' + params, options)
}

export function getFeaturedFaqPosts(pageSize, options) {
  return faqRequest('posts/featured/?page_size=' + pageSize, options)
}

export function getFaqPost(slug, options) {
  return faqRequest(`posts/${encodeURIComponent(slug)}/`, options)
}

export function getFaqAnswers(slug, { page, ...options }) {
  return faqRequest(`posts/${encodeURIComponent(slug)}/answers/?page=${page}`, options)
}

export function getMyFaqAnswers(slug, { page, ...options }) {
  return faqRequest(`posts/${encodeURIComponent(slug)}/my-answers/?page=${page}`, options)
}

export function getFaqUploadOptions(_params, options) {
  return faqRequest('upload-options/', options)
}

export function postFaqAnswer(slug, text, files, onUploadProgress) {
  return faqRequest(`posts/${encodeURIComponent(slug)}/answers/`, {
    signedIn: true,
    method: 'POST',
    body: attachmentBody({ body: text }, files),
    onUploadProgress,
  })
}

export async function changeFaqVote(id, { signedIn, voted }) {
  const options = { signedIn, method: voted ? 'DELETE' : 'PUT' }
  if (!signedIn) {
    options.csrf = await getCsrfToken()
  }
  return faqRequest('answers/' + id + '/vote/', options)
}
