// Même serveur que l'application mobile : toutes les routes et la socket temps réel passent par lui.
export const API_URL = "https://ouedy-node.onrender.com";

export const SIGN_IN_URL = `${API_URL}/api/user/onlogin`;
export const GET_USER_URL = `${API_URL}/api/user/getuser`;
export const GET_RECS_URL = `${API_URL}/api/user/getrecs`;

export const GET_PARTNERS_URL = `${API_URL}/api/partner/getpartners`;
export const LOCK_URL = `${API_URL}/api/partner/partnerstatus`;
export const SEARCH_PARTNER_URL = `${API_URL}/api/partner/searchpartners`;
export const ADD_PARTNER_URL = `${API_URL}/api/partner/addPartner`;
export const UPDATE_PARTNER_URL = `${API_URL}/api/partner/updatepartner`;

export const GET_ORDER_URL = `${API_URL}/api/order/getorders`;
export const ADD_ORDER_URL = `${API_URL}/api/order/addorder`;
export const GET_PENDING_URL = `${API_URL}/api/order/getpendingreturns`;
export const GET_LIST_URL = `${API_URL}/api/order/getlist2`;
export const GET_REPORT_URL = `${API_URL}/api/order/getreports`;

export const ADD_CASH_URL = `${API_URL}/api/cash/addcash`;
export const GET_SERVICE_STATUS_URL = `${API_URL}/api/service/getstatus`;
