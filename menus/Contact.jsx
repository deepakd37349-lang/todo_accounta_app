import React, {useState} from "react";

const Todo = () => {
   

    const [task, setTask] = useState("")
    const [tasks, setTasks] = useState([])

    //add task function
    const handleAddTask = () => {
      if (task.trim() === ""){
        return;
      }

      setTasks([...tasks, task])
      setTask("")
    }
  

  return (
    <>
      <div className="w-[30-rem]">
        <h1 className="text-lg my-2 font-medium text-amber-500">
          To-Do-List
          </h1>

        <div className="flex gap-2">
          <div className="flex-1">
         <input type="text" placeholder="Add your task"
         value={task}
         onChange={(e) => setTask(e.target.value)}
         onKeyDown={(e) => {
          if (e.key === "Enter") handleAddTask()
         }}
         className="w-full px-4 py-3 bg-white text-black outline-none focus:border-amber-500" />
        </div>


        <button
        onClick={handleAddTask}
        className="py-3 px-4 bg-blue-600 text-white hover:bg-blue-700 text-sm font-medium rounded-sm">
          Add Task
          </button>
        </div>
        {/* task list */}
        <div className="mt-4">

          {tasks.map((item, index) => (
            <div
            key={index}
            className="flex justify-between items-center bg-slate-800 text-white p-3 mb-2 rounded"
            >
              <span>{item}</span>

              <button
                onClick={() =>
                setTasks(tasks.filter((_, i) => i !== index))
                }
                className="text-red-400 hover:text-red-600"
                >
                  Delete
                </button>
            </div>
          ))}
        </div>
        <p className="my-3 text-sm text-zinc-400 px-1">Fill task details</p>
      </div>
    </>
  );
};

export default Todo;
