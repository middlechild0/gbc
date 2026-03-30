$word = New-Object -ComObject Word.Application
$word.Visible = $false
$doc = $word.Documents.Open("C:\Users\jim\OneDrive\Desktop\visyx\prescription_form_nnnn.docx")
Write-Output $doc.Content.Text
$doc.Close()
$word.Quit()
