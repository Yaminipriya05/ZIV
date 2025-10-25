

function Forms({ username, setUsername, password, setPassword, handleSubmit}){
    return (
        <form onSubmit={handleSubmit}>
            <label htmlFor="username"> User name</label><br/><br/>
            <input 
            className="form-input" 
            type="text" id="username" placeholder ="Username" 
            value = {username}
            onChange={e => setUsername(e.target.value)}
            required/>
            <br/><br/>
            

            <label htmlFor="password"> Password</label><br/><br/>
            <input 
            className="form-input" 
            type="password" id="password" 
            value = {password}
            onChange={e => setPassword(e.target.value)}
            required/>
            <br/><br/><br/>

            <button id="submitBtn">Submit</button>
        </form>
    );
}

export default Forms;