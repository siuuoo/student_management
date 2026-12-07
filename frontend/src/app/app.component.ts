import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Student, StudentService, Stats } from './student.service';

@Component({
  selector: 'app-root', standalone: true, imports: [CommonModule, FormsModule],
  template: `
  <div class="shell">
    <header class="topbar">
      <div class="brand"><div class="brand-mark">S</div><div><strong>CampusDesk</strong><small>Gestion des étudiants</small></div></div>
      <span class="cloud-tag">● Cloud-ready</span>
    </header>
    <main>
      <section class="intro"><div><p class="eyebrow">ESPACE ADMINISTRATION</p><h1>Gestion des étudiants</h1><p class="muted">Gérez les inscriptions et consultez les statistiques de votre établissement.</p></div>
      <button class="primary" (click)="newStudent()">＋ Ajouter un étudiant</button></section>

      <section class="stats">
        <article class="stat-card"><span class="stat-icon blue">♙</span><div><small>Total étudiants</small><strong>{{stats.total}}</strong></div></article>
        <article class="stat-card"><span class="stat-icon green">▦</span><div><small>Filières représentées</small><strong>{{stats.byFiliere.length}}</strong></div></article>
        <article class="stat-card"><span class="stat-icon purple">↗</span><div><small>Dernière mise à jour</small><strong class="date">{{today}}</strong></div></article>
      </section>

      <section class="panel">
        <div class="panel-head"><div><h2>Liste des étudiants</h2><p class="muted">Consultez, recherchez et gérez les dossiers.</p></div>
          <input class="search" [(ngModel)]="search" (ngModelChange)="loadStudents()" placeholder="⌕  Rechercher un étudiant...">
        </div>
        <div class="table-wrap"><table><thead><tr><th>N° ÉTUDIANT</th><th>NOM COMPLET</th><th>EMAIL</th><th>FILIÈRE</th><th>NIVEAU</th><th>ACTIONS</th></tr></thead>
        <tbody><tr *ngFor="let s of students"><td class="number">{{s.numero}}</td><td><strong>{{s.prenom}} {{s.nom}}</strong></td><td>{{s.email}}</td><td><span class="pill">{{s.filiere}}</span></td><td>{{s.niveau}}</td><td class="actions"><button class="icon-btn" title="Modifier" (click)="edit(s)">✎</button><button class="icon-btn danger" title="Supprimer" (click)="remove(s)">⌫</button></td></tr>
        <tr *ngIf="students.length===0"><td colspan="6" class="empty">Aucun étudiant trouvé. Ajoutez votre premier étudiant.</td></tr></tbody></table></div>
        <div class="panel-foot"> {{students.length}} étudiant(s) affiché(s) <span>Les données sont enregistrées dans MongoDB.</span></div>
      </section>

      <section class="panel distribution"><div class="panel-head"><div><h2>Répartition par filière</h2><p class="muted">Nombre d'étudiants inscrits dans chaque filière.</p></div></div>
      <div *ngIf="stats.byFiliere.length; else noStats" class="bars"><div class="bar-row" *ngFor="let item of stats.byFiliere"><div class="bar-label"><span>{{item._id}}</span><strong>{{item.count}}</strong></div><div class="bar-track"><div class="bar-fill" [style.width.%]="stats.total ? item.count/stats.total*100 : 0"></div></div></div></div>
      <ng-template #noStats><p class="empty">Les statistiques apparaîtront après l'ajout des étudiants.</p></ng-template></section>
    </main>
    <footer>Student Management System <span>Mini-projet Cloud Computing</span></footer>
  </div>

  <div class="modal-backdrop" *ngIf="showForm" (click)="closeForm()">
    <section class="modal" (click)="$event.stopPropagation()"><div class="modal-head"><div><p class="eyebrow">DOSSIER ÉTUDIANT</p><h2>{{editing ? 'Modifier' : 'Ajouter'}} un étudiant</h2></div><button class="icon-btn" (click)="closeForm()">✕</button></div>
      <form (ngSubmit)="save()">
        <div class="form-grid">
          <label>Numéro étudiant<input name="numero" [(ngModel)]="form.numero" required></label>
          <label>Filière<input name="filiere" [(ngModel)]="form.filiere" placeholder="Informatique" required></label>
          <label>Nom<input name="nom" [(ngModel)]="form.nom" required></label>
          <label>Prénom<input name="prenom" [(ngModel)]="form.prenom" required></label>
          <label class="wide">Adresse email<input type="email" name="email" [(ngModel)]="form.email" required></label>
          <label class="wide">Niveau<input name="niveau" [(ngModel)]="form.niveau" placeholder="1ère année" required></label>
        </div>
        <p class="error" *ngIf="error">{{error}}</p>
        <div class="modal-actions"><button type="button" class="secondary" (click)="closeForm()">Annuler</button><button class="primary" type="submit" [disabled]="saving">{{saving ? 'Enregistrement...' : 'Enregistrer'}}</button></div>
      </form>
    </section>
  </div>
  <div class="toast" *ngIf="notice">{{notice}}</div>
  `
})
export class AppComponent implements OnInit {
  private api = inject(StudentService);
  students: Student[] = [];
  stats: Stats = { total: 0, byFiliere: [] };
  search = ''; showForm = false; editing = false; saving = false;
  error = ''; notice = ''; editId = '';
  today = new Date().toLocaleDateString('fr-FR');
  form: Student = this.emptyForm();

  ngOnInit() { this.refresh(); }
  emptyForm(): Student { return { numero:'', nom:'', prenom:'', email:'', filiere:'', niveau:'' }; }
  refresh() { this.loadStudents(); this.loadStats(); }
  loadStudents() { this.api.list(this.search).subscribe({next: data => this.students=data, error: e => this.showError(e)}); }
  loadStats() { this.api.stats().subscribe({next: data => this.stats=data, error: e => this.showError(e)}); }
  newStudent() { this.editing=false; this.form=this.emptyForm(); this.error=''; this.showForm=true; }
  edit(s: Student) { this.editing=true; this.editId=s._id || ''; this.form={...s}; this.error=''; this.showForm=true; }
  closeForm() { this.showForm=false; }
  save() {
    this.saving=true; this.error='';
    const request = this.editing ? this.api.update(this.editId, this.form) : this.api.create(this.form);
    request.subscribe({next: () => { this.saving=false; this.closeForm(); this.refresh(); this.flash(this.editing?'Étudiant modifié.':'Étudiant ajouté.'); },
      error: e => { this.saving=false; this.error=e.error?.message || 'Impossible d’enregistrer les données.'; }});
  }
  remove(s: Student) {
    if (!s._id || !confirm(`Supprimer ${s.prenom} ${s.nom} ?`)) return;
    this.api.delete(s._id).subscribe({next: () => { this.refresh(); this.flash('Étudiant supprimé.'); }, error: e => this.showError(e)});
  }
  showError(e: HttpErrorResponse) { this.flash(e.error?.message || 'Erreur de connexion à l’API. Vérifiez que le backend est démarré.'); }
  flash(message: string) { this.notice=message; setTimeout(()=>this.notice='',3500); }
}
