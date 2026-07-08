import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ListingsView from '../views/ListingsView.vue'
import BookingView from '../views/BookingView.vue'
import DetailView from '../views/DetailView.vue'
import AboutView from '../views/AboutView.vue'
import AddListingView from '../views/AddListingView.vue'
import AdventuresView from '../views/AdventuresView.vue'
import AdventureDetailView from '../views/AdventureDetailView.vue'
import GastronomyView from '../views/GastronomyView.vue'
import GastronomyDetailView from '../views/GastronomyDetailView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import ProfileView from '../views/ProfileView.vue'
import MapView from '../views/MapView.vue'


export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomeView },
    { path: '/listings', component: ListingsView },
    { path: '/adventures', component: AdventuresView },
    { path: '/adventure/:id', component: AdventureDetailView },
    { path: '/gastronomy', component: GastronomyView },
    { path: '/gastronomy/:id', component: GastronomyDetailView },
    { path: '/login', component: LoginView },
    { path: '/register', component: RegisterView },
    { path: '/profile', component: ProfileView },
    { path: '/about', component: AboutView },
    { path: '/add', component: AddListingView },
    { path: '/booking/:id', component: BookingView },
    { path: '/listing/:id', component: DetailView },
    { path: '/map', component: MapView },
  ]
})
