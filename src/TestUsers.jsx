
import { useEffect, useState } from "react";
import { getUsers } from "./services/api";

function TestUsers() {

    const [users, setUsers] = useState([]);

    useEffect(() => {
        getUsers()
            .then(data => setUsers(data))
            .catch(error => console.log(error));
    }, []);

    return (
        <div>
            <h1>SkillForge Users</h1>

            {users.map((user, index) => (
                <p key={index}>
                    {JSON.stringify(user)}
                </p>
            ))}
        </div>
    );
}

export default TestUsers;
