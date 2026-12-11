import * as moduleService from '../services/moduleService.js'

export async function listModules(req, res) {
  const modules = await moduleService.listModules(req.user._id)
  res.json({ modules })
}

export async function createModule(req, res) {
  const module = await moduleService.createModule(req.user._id, req.body)
  res.status(201).json({ module })
}

export async function getModule(req, res) {
  const module = await moduleService.getModule(req.user._id, req.params.id)
  res.json({ module })
}

export async function updateModule(req, res) {
  const module = await moduleService.updateModule(req.user._id, req.params.id, req.body)
  res.json({ module })
}

export async function deleteModule(req, res) {
  await moduleService.deleteModule(req.user._id, req.params.id)
  res.status(204).end()
}
