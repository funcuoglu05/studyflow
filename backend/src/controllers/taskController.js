import * as taskService from '../services/taskService.js'

export async function listTasks(req, res) {
  const tasks = await taskService.listTasks(req.user._id)
  res.json({ tasks })
}

export async function listModuleTasks(req, res) {
  const tasks = await taskService.listModuleTasks(req.user._id, req.params.id)
  res.json({ tasks })
}

export async function createTask(req, res) {
  const task = await taskService.createTask(req.user._id, req.body)
  res.status(201).json({ task })
}

export async function updateTask(req, res) {
  const task = await taskService.updateTask(req.user._id, req.params.id, req.body)
  res.json({ task })
}

export async function changeTaskStatus(req, res) {
  const task = await taskService.changeTaskStatus(req.user._id, req.params.id, req.body.status)
  res.json({ task })
}

export async function deleteTask(req, res) {
  await taskService.deleteTask(req.user._id, req.params.id)
  res.status(204).end()
}
