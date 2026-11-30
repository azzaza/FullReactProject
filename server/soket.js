// const WebSoketServer = require('ws')

const { send_message } = require("./soket_func")
const config = require('config')
const { bindSocketUser, messageForSocketUser } = require('./help/socketAuth')



const Users = []

const P = {
    ADD_ID_S: 'ADD_ID_S',
    TEST: 'TEST',
    SEND: 'SEND',
    SOKET_ADD: 'SOKET_ADD',
}

const m = {
    status: '',
    data: null || {},
    params: 'ADD_ID'
}


const creatM = (params, data = null, status = 200) => {
    return JSON.stringify({ status, data, params })
}

const message = async (data, req, client) => {
    const D = JSON.parse(data.toString())

    switch (D.params) {
        case P.ADD_ID_S:
            try {
                bindSocketUser(client, D.token, config.get('slovo'))
            } catch (error) {
                client.close(1008, 'Authentication required')
                return
            }

            return client.send(creatM(P.ADD_ID_S))
        case P.SEND:

            let authenticatedData
            try {
                authenticatedData = messageForSocketUser(client, D.data)
            } catch (error) {
                client.close(1008, 'Authentication required')
                return
            }

            const m = {
                message: await send_message(authenticatedData),
                id: ''
            }

            client.send(creatM(P.SOKET_ADD, { ...m, id: authenticatedData.another_id }))

            const another_user = await findUser(authenticatedData.another_id)

            if (authenticatedData.another_id != authenticatedData.my_id) {

                delete m.message.myMessage
                another_user && another_user.send(creatM(P.SOKET_ADD, { ...m, id: authenticatedData.my_id }))
            }





            return {}

    }

}



const findUser = (_id) => Users.find(client => {

    return client.paramsUser._id === _id

})





const connection = (client, req) => {

    Users.push(client)

    client.on('message', (data) => message(data, req, client))
    client.on('close', () => {
        const position = Users.indexOf(client);
        Users.splice(position, 1)

    })


}



module.exports = { connection }
