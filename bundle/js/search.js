$(function () {
    $('.ui.dropdown')
        .dropdown({
            allowAdditions: true
        })
    ;
    $('.ui.selection.dropdown')
        .dropdown({
            clearable: true
        })
    ;
    // $('#product-category-id').select2({
    //     // placeholder: "Select a state"
    // });
    $('.addtoselect').select2({
        placeholder: "Vui lòng chọn",
        allowClear: true
    });
    $('#book-select-cat').select2({
        placeholder: $('#book-select-cat').attr('data-content'),
        allowClear: false
    });
    $('#book-select-doctor').select2({
        placeholder:  $('#book-select-doctor').attr('data-content'),
        allowClear: false
    });
    $('#book-select-cat').on('select2:selecting', function(e) {
        // console.log($('#product-province-id').select2('val'));
        // console.log('Selecting: ' , e.params.args.data.id);
        var csrfToken = $('meta[name="csrf-token"]').attr("content");
        $.ajax({
            type: "GET",
            url: "site/getdoctorsearch",
            dataType: "json",
            data: { cat_id: e.params.args.data.id, "_csrf-frontend": csrfToken },
            cache: false,
            success: function (data) {
                $(".search-page .doctor select").html("");
                $(".search-page .doctor select").append(data.list_doctor);
            }
        });
    });
    $('#book-select-date').datepicker({
        uiLibrary: 'bootstrap4',
        autoclose: true,
        todayHighlight: true,
        format: "dd-mm-yyyy",
        dateFormat: 'dd-mm-yyyy',
        minDate: new Date(),
        startDate: new Date(),
    })
    $("#book-submit-button1").click(function (e) {
        e.preventDefault(); // avoid to execute the actual submit of the form.
        var date=$('#book-select-date').val();
        var cat=$('#book-select-cat').val();
        var doctor=$('#book-select-doctor').val();
        console.log(cat+'/'+doctor+'/'+date);
        if(cat=='' || doctor=='' || date==''){
            alert('Vui lòng chọn đầy đủ thông tin!')
        }
        else{
            $.ajax({
                type: "POST",
                url: "site/geturlform",
                dataType: "json",
                data: { cat: cat, doctor: doctor, date:date, "_csrf-frontend": $('meta[name="csrf-token"]').attr("content") },
                cache: false,
                beforeSend: function () {
                    $("#book-submit-button").addClass('noclick');
                },
                success: function (data) {
                    console.log(data.url);
                    window.location.replace(data.url);
                },
                complete: function () {
                    $("#book-submit-button").removeClass('noclick');
                },
                error: function (xhr, ajaxOptions, thrownError) {
                    console.log(xhr.status);
                    console.log(thrownError);
                }
            });
        }
        // var form = $(this);
        // var url = form.attr("action");
        // var type = form.find('[name="SubscribeForm[type]"]').val();
        //
    });
    $("#book-submit-button").click(function (e) {
        e.preventDefault(); // avoid to execute the actual submit of the form.
        var date=$('#book-select-date').val();
        var name=$('#book-form-name').val();
        var phone=$('#book-form-phone').val();
        console.log(name+'/'+phone+'/'+date);
        if(name=='' || phone=='' ||date==''){
            alert('Vui lòng chọn đầy đủ thông tin!')
        }
        else{
            $.ajax({
                type: "POST",
                url: "site/geturlform",
                dataType: "json",
                data: { name: name, phone: phone, date:date, "_csrf-frontend": $('meta[name="csrf-token"]').attr("content") },
                cache: false,
                beforeSend: function () {
                    $("#book-submit-button").addClass('noclick');
                },
                success: function (data) {
                    console.log(data.url);
                    window.location.replace(data.url);
                },
                complete: function () {
                    $("#book-submit-button").removeClass('noclick');
                },
                error: function (xhr, ajaxOptions, thrownError) {
                    console.log(xhr.status);
                    console.log(thrownError);
                }
            });
        }
        // var form = $(this);
        // var url = form.attr("action");
        // var type = form.find('[name="SubscribeForm[type]"]').val();
        //
    });
    $('#subscribeform-cat').change(function (){
        console.log($(this).val());
        $.ajax({
            type: "GET",
            url: "site/getdoctor",
            dataType: "json",
            data: { cat_id: $(this).val(), "_csrf-frontend": $('meta[name="csrf-token"]').attr("content") },
            cache: false,
            success: function (data) {
                $("#subscribeform-doctor").html("");
                $("#subscribeform-doctor").append(data.list_doctor);
            }
        });
    })
})