import app from "./app.js";

const PORT =  5000;


app.listen(PORT, (err) => {
  if(err){
    console.log("Error in starting server")
  }
  console.log(`Server is running on PORT ${PORT}`)
})