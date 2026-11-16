

const SearchBar = ({onChange, data}) => {
  return (
      <input className="border-none  outline-none w-full max-w-3xl text-lg p-3 m-auto" 
        type="text" 
        value={data} 
        placeholder="Type the name of your movie here" 
        onChange ={(e) => onChange(e.target.value)}>
      </input>
  )
}

export default SearchBar