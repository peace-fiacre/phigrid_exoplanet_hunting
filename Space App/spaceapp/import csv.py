import csv

# Nom du fichier CSV à nettoyer
fichier_entree = "TOI_2025.10.03_10.11.51.csv"      # remplace par le nom de ton CSV
fichier_sortie = "TOI_2025.10.03_10.11.51_vf.csv"  # CSV nettoyé

# Ouvrir le CSV d'origine et le CSV de sortie
with open(fichier_entree, 'r', encoding='utf-8') as f_in, \
     open(fichier_sortie, 'w', encoding='utf-8', newline='') as f_out:
    
    lecteur = csv.reader(f_in)
    ecrivain = csv.writer(f_out)
    
    # Lire chaque ligne
    for ligne in lecteur:
        # Supprimer les colonnes vides supplémentaires
        ligne_nettoyee = [cellule.strip() for cellule in ligne if cellule.strip() != '']
        ecrivain.writerow(ligne_nettoyee)

print(f"CSV nettoyé sauvegardé sous : {fichier_sortie}")