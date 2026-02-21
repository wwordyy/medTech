const ROLES = {
    ADMIN: 1,
    MANAGER: 2,
    DIRECTOR: 3,
};
const MENU_ACCESS = {
    warehouses: [1, 2],
    clients: [1, 2],
    contracts: [1, 2],
    personnel: [1],
    reports: [1, 3],
    services: [1, 2],
};
const CAN_ADD_WAREHOUSE = [1];
const CAN_EDIT_WAREHOUSE = [1];
const CAN_DELETE_WAREHOUSE = [1];

const CAN_ADD_CLIENT = [1];
const CAN_EDIT_CLIENT = [1];
const CAN_DELETE_CLIENT = [1];

const CAN_CREATE_CONTRACT = [1, 2];
const CAN_EDIT_CONTRACT = [1, 2];
const CAN_DELETE_CONTRACT = [1, 2];
const CAN_CHANGE_PAYMENT_STATUS = [1, 2];

const CAN_MANAGE_SERVICES = [1, 2];
const CAN_MANAGE_PERSONNEL = [1];
const CAN_ASSIGN_ROLES = [1];
const CAN_VIEW_REPORTS = [1, 3];
const CAN_FORGOT_PASSWORD = [1];
function hasMenuAccess(roleId, menuId) {
    const ids = MENU_ACCESS[menuId];
    return ids && ids.includes(Number(roleId));
}

function can(roleId, permission) {
    const map = {
        addWarehouse: CAN_ADD_WAREHOUSE,
        editWarehouse: CAN_EDIT_WAREHOUSE,
        deleteWarehouse: CAN_DELETE_WAREHOUSE,
        addClient: CAN_ADD_CLIENT,
        editClient: CAN_EDIT_CLIENT,
        deleteClient: CAN_DELETE_CLIENT,
        createContract: CAN_CREATE_CONTRACT,
        editContract: CAN_EDIT_CONTRACT,
        deleteContract: CAN_DELETE_CONTRACT,
        changePaymentStatus: CAN_CHANGE_PAYMENT_STATUS,
        manageServices: CAN_MANAGE_SERVICES,
        managePersonnel: CAN_MANAGE_PERSONNEL,
        assignRoles: CAN_ASSIGN_ROLES,
        viewReports: CAN_VIEW_REPORTS,
        forgotPassword: CAN_FORGOT_PASSWORD,
    };
    const ids = map[permission];
    return ids && ids.includes(Number(roleId));
}

module.exports = { ROLES, hasMenuAccess, can };
