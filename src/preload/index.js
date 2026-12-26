import { contextBridge, ipcRenderer } from 'electron'

// 暴露给渲染进程的受控 API
const api = {
  listClasses: () => ipcRenderer.invoke('db:listClasses'),
  addClass: (className) => ipcRenderer.invoke('db:addClass', className),
  listStudents: (className) => ipcRenderer.invoke('db:listStudents', className),
  listStudentsDetail: (className) => ipcRenderer.invoke('db:listStudentsDetail', className),
  addStudent: (name, className) => ipcRenderer.invoke('db:addStudent', name, className),
  deleteStudent: (id) => ipcRenderer.invoke('db:deleteStudent', id),
  deleteStudents: (ids) => ipcRenderer.invoke('db:deleteStudents', ids),
  clearClass: (className) => ipcRenderer.invoke('db:clearClass', className),
  importStudents: (rows) => ipcRenderer.invoke('db:importStudents', rows),
  pickExcel: () => ipcRenderer.invoke('dialog:pickExcel')
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.api = api
}

export { }